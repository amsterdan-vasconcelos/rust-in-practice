use serde::Serialize;
use std::hint::black_box;

use crate::{
    config::database::{POOL_CREATE_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT},
    infra::database::turso::open_database,
};

use crate::infra::database::turso::benchmark::{
    cases::CASES,
    fixtures::{Fixture, native_connect},
};

const ITERATIONS: usize = 1000;
const REPETITIONS: usize = 7;
const WARMUP: usize = 100;

#[derive(Serialize)]
struct Measurement {
    case: &'static str,
    repetition: usize,
    mean_us: f64,
    p50_us: f64,
    p95_us: f64,
    p99_us: f64,
    samples_ns: Vec<u64>,
}

#[tokio::test]
#[ignore = "medição manual em release; consulte docs/database-performance.md"]
async fn measure_database_costs() -> Result<(), Box<dyn std::error::Error>> {
    if cfg!(debug_assertions) {
        return Err(std::io::Error::other("a medição exige --release").into());
    }
    let fixture = Fixture::new().await?;
    let mut measurements = Vec::new();
    for repetition in 1..=REPETITIONS {
        // Rotacionar e inverter a ordem reduz o favorecimento de um caso pela posição.
        let mut cases = CASES.to_vec();
        let length = cases.len();
        cases.rotate_left((repetition - 1) * 3 % length);
        if repetition % 2 == 0 {
            cases.reverse();
        }
        for (name, operation) in cases {
            let pool = if operation.uses_pool() {
                Some(open_database(&fixture.path).await?)
            } else {
                None
            };
            let reused = if operation.reuses_connection() {
                Some(native_connect(&fixture.database).await?)
            } else {
                None
            };
            for _ in 0..WARMUP {
                black_box(
                    operation
                        .sample(&fixture.database, reused.as_ref(), pool.as_ref())
                        .await?,
                );
            }
            let mut samples_ns = Vec::with_capacity(ITERATIONS);
            for _ in 0..ITERATIONS {
                let duration = operation
                    .sample(&fixture.database, reused.as_ref(), pool.as_ref())
                    .await?;
                samples_ns.push(duration.as_nanos().try_into()?);
            }
            let mut sorted = samples_ns.clone();
            sorted.sort_unstable();
            let percentile =
                |percent: usize| sorted[(percent * ITERATIONS).div_ceil(100) - 1] as f64 / 1000.0;
            let mean_us =
                samples_ns.iter().map(|&ns| ns as f64).sum::<f64>() / ITERATIONS as f64 / 1000.0;
            measurements.push(Measurement {
                case: name,
                repetition,
                mean_us,
                p50_us: percentile(50),
                p95_us: percentile(95),
                p99_us: percentile(99),
                samples_ns,
            });
        }
    }
    let result = serde_json::json!({
        "profile": "release", "runtime": "tokio current_thread", "concurrency": 1,
        "iterations": ITERATIONS, "repetitions": REPETITIONS, "warmup": WARMUP,
        "dataset": { "lists": 100, "tasks": 200, "descriptionCharacters": 256, "pageRows": 51 },
        "pool": { "maxSize": POOL_SIZE, "waitTimeoutMs": POOL_WAIT_TIMEOUT.as_millis(),
            "createTimeoutMs": POOL_CREATE_TIMEOUT.as_millis(), "implementation": "toasty" },
        "binaryPath": std::env::current_exe()?,
        "listsSql": crate::features::list::infra::repositories::turso::find_lists::SQL,
        "tasksSql": crate::features::task::infra::repositories::turso::find_tasks_by_list::SQL,
        "measurements": measurements,
    });
    println!("DATABASE_BENCHMARK_JSON={result}");
    Ok(())
}
