import { Card } from "~/components/ui/card"
import { Glossary } from "~/components/glossary/Glossary"
import { Code, CodeExample } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Testar o comportamento das camadas HTTP",
  "Conferir e exportar o documento OpenAPI"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Teste entradas inválidas e rotas inexistentes" },
  { id: "declare-os-modulos", title: "3. Confira a paginação" },
  { id: "cubra-entradas-e-os-casos-de-paginacao", title: "4. Teste limites do corpo e dos campos" },
  { id: "exercite-politicas-de-host-e-origem", title: "5. Exercite políticas de host e origem" },
  { id: "teste-a-selecao-de-hosts", title: "6. Teste os destinos aceitos pela API" },
  { id: "exercite-a-capacidade-e-os-prazos", title: "7. Exercite a capacidade e os prazos" },
  { id: "teste-a-capacidade-das-requisicoes", title: "8. Teste capacidade e recuperação" },
  { id: "confira-o-que-entra-no-log", title: "9. Confira o que entra no log" },
  { id: "consulte-ou-exporte-o-contrato", title: "10. Consulte ou exporte o contrato" },
  { id: "confira-a-etapa-antes-de-continuar", title: "11. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "12. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "13. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("http-tests")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>A autorização já está coberta. Vamos olhar para o que acontece quando o cliente usa uma origem diferente, envia um corpo grande demais ou monta uma página inválida.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Teste uma fronteira HTTP por vez</p>
            <ol class="grid gap-1">
              <li>Compare respostas para requisições inválidas e limites.</li>
              <li>Exercite origem, host, prazos e capacidade.</li>
              <li>Confira o conteúdo dos logs e do OpenAPI.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Abra o manifesto na raiz de <code>authentication-and-configuration</code>. Ao executar <code>cargo test</code> ou <code>cargo run</code>, o Cargo resolve as versões e baixa o que precisa para compilar.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <p>Atualize o manifesto com as dependências desta etapa. Use esta versão completa para manter as crates e as features que as aulas anteriores usam.</p>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
argon2 = { version = "0.5.3", features = ["std"] }
axum = "0.8.9"
axum-server = "0.9.2"
dotenvy = "0.15.7"
jsonwebtoken = { version = "10.4.0", default-features = false, features = ["rust_crypto"] }
serde = { version = "1.0.229", features = ["derive"] }
serde_json = "1.0.154"
sha2 = "0.10.9"
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "macros", "migrate"] }
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread", "net", "signal", "time", "sync"] }
tower = { version = "0.5.3", features = ["util"] }
tower-http = { version = "0.7.1", features = ["cors", "timeout", "trace"] }
tracing = "0.1.44"
tracing-subscriber = { version = "0.3.23", features = ["env-filter"] }
url = "2.5.8"
utoipa = "6"
utoipa-axum = "0.3"
uuid = { version = "1.29.2", features = ["v4"] }

[dev-dependencies]
futures-util = "0.3"
tempfile = "3.27.0"
tokio = { version = "1.54.1", features = ["test-util"] }
`}</Code>
            </Subchapter>
            <p>Os testes de concorrência usam <code>futures</code> como apoio para controlar o momento em que operações assíncronas avançam. Assim é possível observar uma chamada enquanto outra ainda ocupa capacidade.</p>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Comece pelos erros de entrada e pelas chamadas a rotas inexistentes. Os dois arquivos ficam em <code>src/app/tests/</code>, que já existe.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>fallbacks</code>, <code>lists</code>, <code>ownership</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod fallbacks;
mod lists;
mod ownership;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente <code>request_validation</code> e <code>fallbacks</code> para carregar os dois arquivos deste capítulo.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/request_validation.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/request_validation.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/request_validation.rs" checkpoint>{`use crate::app::tests::support::{default_page, json_body, request, test_app};
use axum::{Router, http::StatusCode};
use serde_json::{Value, json};

async fn create_list(app: &Router) -> Value {
    let response = request(app, "POST", "/lists", r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

#[tokio::test]
async fn rejects_unknown_fields_when_creating_list() {
    let app = test_app().await;
    let response = request(&app, "POST", "/lists", r#"{"name":"Escola","extra":true}"#).await;
    assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(json_body(response).await["code"], "invalid_json");
    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        default_page(json!([]))
    );
}

#[tokio::test]
async fn rejects_unknown_fields_without_updating_list() {
    let app = test_app().await;
    let original = create_list(&app).await;
    let id = original["id"].as_str().expect("a lista deveria ter um ID");
    let path = format!("/lists/{id}");
    let response = request(&app, "PUT", &path, r#"{"name":"Compras","extra":true}"#).await;
    assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(
        json_body(request(&app, "GET", &path, "").await).await,
        original
    );
}

#[tokio::test]
async fn rejects_unknown_fields_without_creating_task() {
    let app = test_app().await;
    let list = create_list(&app).await;
    let body = json!({"list_id":list["id"], "name":"Estudar", "descripton":"Texto"});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);

    let id = list["id"].as_str().expect("a lista deveria ter um ID");
    let response = request(&app, "GET", &format!("/lists/{id}/tasks"), "").await;
    assert_eq!(json_body(response).await, default_page(json!([])));
}

#[tokio::test]
async fn openapi_disallows_unknown_request_fields() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;

    for name in [
        "CreateListRequest",
        "UpdateListRequest",
        "CreateTaskRequest",
        "UpdateTaskRequest",
    ] {
        assert_eq!(
            document["components"]["schemas"][name]["additionalProperties"], false,
            "{name}"
        );
    }
}
`}</Code>
              <p>Envie um campo JSON desconhecido para comprovar que um erro de digitação resulta em uma rejeição. Depois confira os dados persistidos para assegurar que a aplicação não executou a operação rejeitada.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/fallbacks.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/fallbacks.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/fallbacks.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
use axum::http::StatusCode;
use axum::http::header::ALLOW;
use serde_json::json;
use std::collections::BTreeSet;

#[tokio::test]
async fn unknown_routes_return_json_404_for_different_methods() {
    let app = test_app().await;

    for method in ["GET", "POST", "PATCH"] {
        let response = request(&app, method, "/rota-inexistente", "").await;

        assert_eq!(response.status(), StatusCode::NOT_FOUND);
        assert!(!response.headers().contains_key(ALLOW));
        assert_eq!(
            json_body(response).await,
            json!({"code": "not_found", "message": "rota não encontrada"})
        );
    }
}

#[tokio::test]
async fn unsupported_methods_return_json_405_and_preserve_allowed_methods() {
    let app = test_app().await;

    for (path, expected_methods) in [
        ("/lists", &["GET", "HEAD", "POST"][..]),
        ("/lists/invalid-id", &["DELETE", "GET", "HEAD", "PUT"][..]),
        ("/tasks", &["POST"][..]),
        ("/tasks/invalid-id", &["DELETE", "PUT"][..]),
        ("/lists/invalid-id/tasks", &["GET", "HEAD"][..]),
        ("/health", &["GET", "HEAD"][..]),
        ("/openapi.json", &["GET", "HEAD"][..]),
    ] {
        let response = request(&app, "PATCH", path, "").await;

        assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED, "{path}");
        let allowed: BTreeSet<_> = response.headers()[ALLOW]
            .to_str()
            .expect("Allow deveria conter métodos legíveis")
            .split(',')
            .map(str::trim)
            .collect();
        assert_eq!(
            allowed,
            expected_methods.iter().copied().collect(),
            "{path}"
        );
        assert_eq!(
            json_body(response).await,
            json!({"code": "method_not_allowed", "message": "método não permitido"})
        );
    }
}

#[tokio::test]
async fn missing_resource_keeps_its_specific_not_found_message() {
    let app = test_app().await;
    let id = uuid::Uuid::new_v4();

    for (method, path, message) in [
        ("GET", format!("/lists/{id}"), "lista não encontrada"),
        ("DELETE", format!("/tasks/{id}"), "tarefa não encontrada"),
    ] {
        let response = request(&app, method, &path, "").await;

        assert_eq!(response.status(), StatusCode::NOT_FOUND);
        assert_eq!(
            json_body(response).await,
            json!({"code": "not_found", "message": message})
        );
    }
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>unknown_routes_return_json_404_for_different_methods</code>, <code>unsupported_methods_return_json_405_and_preserve_allowed_methods</code>, <code>missing_resource_keeps_its_specific_not_found_message</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Onde duas requisições inválidas param">{`URI sem rota → fallback do router
URI conhecida com JSON truncado → extrator de corpo
`}</CodeExample>
            <p>O status e o campo <code>code</code> mostram qual fronteira detectou o problema. Isso ajuda a localizar a falha sem olhar a implementação do handler.</p>
            <Glossary terms={["http_tests", "extractors", "json"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Com os erros básicos cobertos, verifique o que a API devolve ao pedir uma página de listas ou tarefas. Na raiz do projeto, crie a pasta de paginação. Prepare os dados de apoio antes dos cenários.</p>
            <Code language="bash">{`mkdir -p src/app/tests/pagination
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/app/tests/pagination</code>.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>fallbacks</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod fallbacks;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente <code>pagination</code> e preserve os módulos das etapas anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>pages</code>, <code>schemas</code>, <code>support</code>, <code>validation</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/pagination/mod.rs" checkpoint>{`mod pages;
mod schemas;
mod support;
mod validation;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>pages</code>, <code>schemas</code>, <code>support</code>, <code>validation</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/app/tests/pagination/support.rs" checkpoint>{`use crate::{
    app::router::build_app,
    config::http::HttpConfig,
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
        },
    },
    infra::database::sqlite::test_support::owned_test_database,
    shared::test_support::test_user_id,
};

use axum::Router;
use serde_json::Value;

pub async fn collections(count: usize) -> (Router, Vec<String>) {
    let database = owned_test_database().await;
    let lists = SqliteListRepository::new(database.clone());
    let tasks = SqliteTaskRepository::new(database.clone());
    let ids: Vec<_> = (0..count)
        .map(|i| format!("00000000-0000-4000-8000-{i:012x}"))
        .collect();
    for i in (0..count).rev() {
        lists
            .save(
                test_user_id(),
                &List {
                    id: ids[i].parse::<ListId>().expect("o ID deveria ser válido"),
                    name: ListName::try_from(format!("Item {:03}", i / 2))
                        .expect("o nome deveria ser válido"),
                },
            )
            .await
            .expect("a lista deveria ser salva");
    }
    for i in (0..count).rev() {
        let outcome = tasks
            .save(
                test_user_id(),
                &Task {
                    id: ids[i].parse::<TaskId>().expect("o ID deveria ser válido"),
                    list_id: ids[0].parse().expect("o ID da lista deveria ser válido"),
                    name: TaskName::try_from(format!("Item {:03}", i / 2))
                        .expect("o nome deveria ser válido"),
                    description: None,
                },
            )
            .await
            .expect("a tarefa deveria ser salva");
        assert_eq!(outcome, SaveTaskOutcome::Created);
    }
    let outcome = tasks
        .save(
            test_user_id(),
            &Task {
                id: TaskId::new(),
                list_id: ids[1].parse().expect("o ID deveria ser válido"),
                name: TaskName::try_from("AAA de outra lista".to_string())
                    .expect("o nome deveria ser válido"),
                description: None,
            },
        )
        .await
        .expect("a tarefa de outra lista deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (build_app(database, HttpConfig::default()), ids)
}

pub fn item_ids(page: &Value) -> Vec<String> {
    page["items"]
        .as_array()
        .expect("items deveria ser um array")
        .iter()
        .map(|item| {
            item["id"]
                .as_str()
                .expect("o ID deveria ser texto")
                .to_string()
        })
        .collect()
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/pages.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/pagination/pages.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/pagination/pages.rs" checkpoint>{`use crate::app::tests::{
    pagination::support::{collections, item_ids},
    support::{json_body, request, test_app},
};

use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn paginates_both_collections_in_name_and_id_order() {
    let (app, ids) = collections(5).await;
    for path in ["/lists".to_string(), format!("/lists/{}/tasks", ids[0])] {
        for (offset, limit, expected, has_more) in [
            (0, 2, &ids[0..2], true),
            (2, 2, &ids[2..4], true),
            (4, 2, &ids[4..5], false),
            (3, 2, &ids[3..5], false),
            (5, 2, &ids[5..], false),
            (u32::MAX, 2, &ids[5..], false),
        ] {
            let uri = format!("{path}?limit={limit}&offset={offset}");
            let response = request(&app, "GET", &uri, "").await;
            assert_eq!(response.status(), StatusCode::OK, "{uri}");
            let page = json_body(response).await;
            assert_eq!(item_ids(&page), expected, "{uri}");
            assert_eq!(
                page["pagination"],
                json!({"limit": limit, "offset": offset, "has_more": has_more})
            );
        }
    }
}

#[tokio::test]
async fn defaults_and_maximum_limit_bound_responses() {
    let (app, ids) = collections(105).await;
    for path in ["/lists".to_string(), format!("/lists/{}/tasks", ids[0])] {
        for (query, limit, offset, has_more) in [
            ("", 50, 0, true),
            ("?offset=5", 50, 5, true),
            ("?limit=100", 100, 0, true),
            ("?limit=100&offset=5", 100, 5, false),
            ("?limit=1", 1, 0, true),
        ] {
            let page = json_body(request(&app, "GET", &format!("{path}{query}"), "").await).await;
            assert_eq!(item_ids(&page), ids[offset..offset + limit]);
            assert_eq!(
                page["pagination"],
                json!({"limit": limit, "offset": offset, "has_more": has_more})
            );
        }
    }
}

#[tokio::test]
async fn empty_pages_are_distinguished_from_missing_lists() {
    let app = test_app().await;
    let list = json_body(request(&app, "POST", "/lists", r#"{"name":"Escola"}"#).await).await;
    let id = list["id"].as_str().expect("o ID deveria existir");
    let path = format!("/lists/{id}/tasks?limit=2&offset=100");
    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(
        json_body(response).await,
        json!({"items": [], "pagination": {"limit": 2, "offset": 100, "has_more": false}})
    );

    assert_eq!(
        request(&app, "DELETE", &format!("/lists/{id}"), "")
            .await
            .status(),
        StatusCode::NO_CONTENT
    );
    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>paginates_both_collections_in_name_and_id_order</code>, <code>defaults_and_maximum_limit_bound_responses</code>, <code>empty_pages_are_distinguished_from_missing_lists</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="A ordem torna a paginação previsível">{`Consulta ordenada: Ana/ID 1, Ana/ID 2, Bia/ID 3
limit=2, offset=0 → Ana/ID 1, Ana/ID 2
limit=2, offset=2 → Bia/ID 3
`}</CodeExample>
            <p>O ID desempata nomes iguais. O teste percorre as páginas e verifica se os itens aparecem sem repetir a fronteira da página anterior.</p>
            <Subchapter title={<code>src/app/tests/pagination/schemas.rs</code>}>
              <p>Os clientes podem depender do OpenAPI. Confira que os campos e restrições documentados correspondem ao que as rotas realmente aceitam e devolvem.</p>
              <Code language="rust" path="src/app/tests/pagination/schemas.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};

#[tokio::test]
async fn documents_query_limits_and_typed_page_responses() {
    let app = test_app().await;
    let doc = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    for (path, item_schema) in [
        ("/lists", "ListResponse"),
        ("/lists/{id}/tasks", "TaskResponse"),
    ] {
        let operation = &doc["paths"][path]["get"];
        let parameters = operation["parameters"]
            .as_array()
            .expect("os parâmetros deveriam existir");
        for (name, min, max, default) in
            [("limit", 1, 100u64, 50), ("offset", 0, u32::MAX as u64, 0)]
        {
            let param = parameters
                .iter()
                .find(|p| p["name"] == name)
                .expect("o parâmetro deveria existir");
            assert_eq!(param["in"], "query");
            assert_eq!(param["required"], false, "{path}: {name} deve ser opcional");
            assert_eq!(param["schema"]["minimum"], min);
            assert_eq!(param["schema"]["maximum"], max);
            assert_eq!(param["schema"]["default"], default);
        }
        let reference =
            operation["responses"]["200"]["content"]["application/json"]["schema"]["$ref"]
                .as_str()
                .expect("a resposta deveria ter schema próprio");
        let name = reference
            .strip_prefix("#/components/schemas/")
            .expect("a referência deveria ser local");
        let schema = &doc["components"]["schemas"][name];
        assert_eq!(schema["properties"]["items"]["type"], "array");
        let item = &schema["properties"]["items"]["items"];
        let expected = &doc["components"]["schemas"][item_schema];
        assert!(expected.is_object());
        if let Some(reference) = item["$ref"].as_str() {
            assert_eq!(reference, format!("#/components/schemas/{item_schema}"));
        } else {
            assert_eq!(item, expected);
        }
        assert_eq!(
            schema["properties"]["pagination"]["$ref"],
            "#/components/schemas/PaginationResponse"
        );
        assert!(operation["responses"]["400"].is_object());
    }
}
`}</Code>
              <p>O teste <code>documents_query_limits_and_typed_page_responses</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/validation.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/pagination/validation.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/pagination/validation.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
use axum::http::StatusCode;

#[tokio::test]
async fn rejects_invalid_queries_with_json_errors_before_handlers() {
    let app = test_app().await;
    let missing = uuid::Uuid::new_v4();
    for path in ["/lists".to_string(), format!("/lists/{missing}/tasks")] {
        for query in [
            "limit=0",
            "limit=101",
            "limit=-1",
            "limit=abc",
            "limit=4294967296",
            "offset=-1",
            "offset=4294967296",
            "offset=abc",
            "offset=1.5",
            "limit=",
            "offset=",
            "limit=1&limit=2",
            "offset=1&offset=2",
            "skip=1",
        ] {
            let uri = format!("{path}?{query}");
            let response = request(&app, "GET", &uri, "").await;
            assert_eq!(response.status(), StatusCode::BAD_REQUEST, "{uri}");
            assert_eq!(json_body(response).await["code"], "invalid_request");
        }
    }
}
`}</Code>
              <p>O teste <code>rejects_invalid_queries_with_json_errors_before_handlers</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "pagination", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Agora confira os limites de tamanho. Crie na raiz do projeto a pasta que vai reunir os testes de corpo, campos e documentação desses limites.</p>
            <Code language="bash">{`mkdir -p src/app/tests/limits
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/app/tests/limits</code>.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>fallbacks</code>, <code>limits</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod fallbacks;
mod limits;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente <code>limits</code> e preserve os módulos das etapas anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/limits/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>body</code>, <code>fields</code>, <code>schemas</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/limits/mod.rs" checkpoint>{`mod body;
mod fields;
mod schemas;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>body</code>, <code>fields</code>, <code>schemas</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/limits/body.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/limits/body.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/limits/body.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, seeded_app};

use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn json_body_limit_is_64_kib_for_create_and_update_routes() {
    let (app, list, task) = seeded_app().await;
    let list_path = format!(
        "/lists/{}",
        list["id"].as_str().expect("a lista deveria ter ID")
    );
    let task_path = format!(
        "/tasks/{}",
        task["id"].as_str().expect("a tarefa deveria ter ID")
    );

    for (method, path, body, status) in [
        (
            "POST",
            "/lists",
            json!({"name": "Compras"}),
            StatusCode::CREATED,
        ),
        (
            "PUT",
            &list_path,
            json!({"name": "Compras"}),
            StatusCode::OK,
        ),
        (
            "POST",
            "/tasks",
            json!({"list_id": list["id"], "name": "Revisar"}),
            StatusCode::CREATED,
        ),
        (
            "PUT",
            &task_path,
            json!({"name": "Revisar"}),
            StatusCode::OK,
        ),
    ] {
        let mut body = body.to_string();
        body.push_str(&" ".repeat(64 * 1024 - body.len()));

        let response = request(&app, method, path, &format!("{body} ")).await;
        assert_eq!(
            response.status(),
            StatusCode::PAYLOAD_TOO_LARGE,
            "{method} {path}"
        );
        let error = json_body(response).await;
        assert_eq!(error["code"], "invalid_json");
        assert!(error["message"].is_string());

        assert_eq!(
            request(&app, method, path, &body).await.status(),
            status,
            "{method} {path}"
        );
    }
}
`}</Code>
              <p>O teste <code>json_body_limit_is_64_kib_for_create_and_update_routes</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/limits/fields.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/limits/fields.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/limits/fields.rs" checkpoint>{`use crate::app::tests::support::{default_page, json_body, request, seeded_app};

use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn oversized_fields_are_rejected_without_changing_data() {
    let (app, list, task) = seeded_app().await;
    let list_id = list["id"].as_str().expect("a lista deveria ter um ID");
    let task_id = task["id"].as_str().expect("a tarefa deveria ter um ID");
    let list_path = format!("/lists/{list_id}");
    let task_path = format!("/tasks/{task_id}");

    for (method, path, body, limit) in [
        ("POST", "/lists", json!({"name": "á".repeat(101)}), "100"),
        ("PUT", &list_path, json!({"name": "á".repeat(101)}), "100"),
        (
            "POST",
            "/tasks",
            json!({"list_id": list_id, "name": "á".repeat(201)}),
            "200",
        ),
        ("PUT", &task_path, json!({"name": "á".repeat(201)}), "200"),
        (
            "POST",
            "/tasks",
            json!({"list_id": list_id, "name": "Estudar", "description": "á".repeat(5001)}),
            "5000",
        ),
        (
            "PUT",
            &task_path,
            json!({"name": "Alterado", "description": "á".repeat(5001)}),
            "5000",
        ),
    ] {
        let response = request(&app, method, path, &body.to_string()).await;
        assert_eq!(
            response.status(),
            StatusCode::BAD_REQUEST,
            "{method} {path}"
        );
        let error = json_body(response).await;
        assert_eq!(error["code"], "invalid_request");
        assert!(
            error["message"]
                .as_str()
                .expect("a mensagem deveria ser texto")
                .contains(limit)
        );
    }

    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        default_page(json!([list]))
    );
    let path = format!("/lists/{list_id}/tasks");
    assert_eq!(
        json_body(request(&app, "GET", &path, "").await).await,
        default_page(json!([task]))
    );
}

#[tokio::test]
async fn accepts_unicode_fields_at_limits() {
    let (app, list, _) = seeded_app().await;
    let body = json!({"name": "á".repeat(100)});
    assert_eq!(
        request(&app, "POST", "/lists", &body.to_string())
            .await
            .status(),
        StatusCode::CREATED
    );

    let body =
        json!({"list_id": list["id"], "name": "á".repeat(200), "description": "🦀".repeat(5000)});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let task = json_body(response).await;
    assert_eq!(task["name"], body["name"]);
    assert_eq!(task["description"], body["description"]);
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>oversized_fields_are_rejected_without_changing_data</code>, <code>accepts_unicode_fields_at_limits</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/limits/schemas.rs</code>}>
              <p>Os clientes podem depender do OpenAPI. Confira que os campos e restrições documentados correspondem ao que as rotas realmente aceitam e devolvem.</p>
              <Code language="rust" path="src/app/tests/limits/schemas.rs" checkpoint>{`use crate::{
    app::tests::support::{json_body, request, test_app},
    features::{
        list::domain::list_name::ListName,
        task::domain::{task_description::TaskDescription, task_name::TaskName},
    },
};

#[tokio::test]
async fn documented_field_limits_match_domain_limits() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;

    for name in ["CreateListRequest", "UpdateListRequest", "ListResponse"] {
        assert_eq!(
            document["components"]["schemas"][name]["properties"]["name"]["maxLength"],
            ListName::MAX_LENGTH
        );
    }
    for name in ["CreateTaskRequest", "UpdateTaskRequest", "TaskResponse"] {
        let properties = &document["components"]["schemas"][name]["properties"];
        assert_eq!(properties["name"]["maxLength"], TaskName::MAX_LENGTH);
        assert_eq!(
            properties["description"]["maxLength"],
            TaskDescription::MAX_LENGTH
        );
    }
}
`}</Code>
              <p>O teste <code>documented_field_limits_match_domain_limits</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <CodeExample language="text" title="Compare tamanho do corpo e tamanho de um campo">{`Corpo excede o limite de bytes → camada HTTP rejeita a leitura
Corpo cabe, mas o campo não atende sua regra → validação rejeita o valor
`}</CodeExample>
            <p>Os testes variam uma restrição por vez. Quando a entrada é recusada, confira também que os dados anteriores continuam disponíveis.</p>
            <Glossary terms={["http_tests", "domain_validation", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Um navegador pode fazer chamadas de outra origem, e cada requisição tem um host de destino. Comece pelos casos de CORS no arquivo abaixo.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>cors</code>, <code>fallbacks</code>, <code>limits</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod cors;
mod fallbacks;
mod limits;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Mantenha as declarações anteriores e acrescente <code>cors</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/cors.rs</code>}>
              <p>Exercite o preflight e as chamadas de origens diferentes para observar os cabeçalhos que o navegador receberia.</p>
              <Code language="rust" path="src/app/tests/cors.rs" checkpoint>{`use crate::{
    app::{
        router::build_app,
        tests::support::{request, test_app, test_bearer},
    },
    config::http::HttpConfig,
    infra::{database::sqlite::open_database, http::cors::CorsConfig},
};

use axum::http::header::{
    ACCESS_CONTROL_ALLOW_CREDENTIALS, ACCESS_CONTROL_ALLOW_HEADERS, ACCESS_CONTROL_ALLOW_METHODS,
    ACCESS_CONTROL_ALLOW_ORIGIN, ACCESS_CONTROL_REQUEST_HEADERS, ACCESS_CONTROL_REQUEST_METHOD,
    ALLOW, ORIGIN,
};
use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
    response::Response,
};
use tower::ServiceExt;

async fn cors_request(app: &Router, method: &str, path: &str, origin: &str) -> Response {
    let mut builder = Request::builder()
        .method(method)
        .uri(path)
        .header("host", "localhost")
        .header(ORIGIN, origin);

    if method == "OPTIONS" {
        builder = builder
            .header(ACCESS_CONTROL_REQUEST_METHOD, "POST")
            .header(
                ACCESS_CONTROL_REQUEST_HEADERS,
                "content-type, authorization",
            );
    } else {
        builder = builder.header("authorization", test_bearer());
    }

    app.clone()
        .oneshot(
            builder
                .body(Body::empty())
                .expect("a requisição deveria ser válida"),
        )
        .await
        .expect("o roteador deveria responder")
}

#[tokio::test]
async fn preflight_allows_local_frontends_and_explicit_methods_and_headers() {
    let app = test_app().await;

    for origin in ["http://localhost:5173", "http://127.0.0.1:5173"] {
        let response = cors_request(&app, "OPTIONS", "/tasks", origin).await;

        assert_eq!(response.status(), StatusCode::OK);
        let headers = response.headers();
        assert_eq!(headers[ACCESS_CONTROL_ALLOW_ORIGIN], origin);
        let methods: std::collections::BTreeSet<_> = headers[ACCESS_CONTROL_ALLOW_METHODS]
            .to_str()
            .expect("os métodos deveriam ser legíveis")
            .split(',')
            .map(str::trim)
            .collect();
        assert_eq!(
            methods,
            ["GET", "POST", "PUT", "DELETE"].into_iter().collect()
        );
        let allowed_headers: std::collections::BTreeSet<_> = headers[ACCESS_CONTROL_ALLOW_HEADERS]
            .to_str()
            .unwrap()
            .split(',')
            .map(str::trim)
            .collect();
        assert_eq!(
            allowed_headers,
            ["authorization", "content-type"].into_iter().collect()
        );
        assert!(!headers.contains_key(ACCESS_CONTROL_ALLOW_CREDENTIALS));
    }
}

#[tokio::test]
async fn allowed_origin_can_read_success_and_error_responses() {
    let app = test_app().await;
    let origin = "http://localhost:5173";

    for (method, path, status) in [
        ("GET", "/health", StatusCode::OK),
        ("POST", "/lists", StatusCode::UNSUPPORTED_MEDIA_TYPE),
        ("GET", "/rota-inexistente", StatusCode::NOT_FOUND),
        ("PATCH", "/lists", StatusCode::METHOD_NOT_ALLOWED),
    ] {
        let response = cors_request(&app, method, path, origin).await;

        assert_eq!(response.status(), status);
        assert_eq!(response.headers()[ACCESS_CONTROL_ALLOW_ORIGIN], origin);
        if status == StatusCode::METHOD_NOT_ALLOWED {
            assert!(response.headers().contains_key(ALLOW));
        }
    }
}

#[tokio::test]
async fn unknown_origins_receive_no_cors_authorization() {
    let app = test_app().await;

    for origin in [
        "https://untrusted.example.com",
        "http://localhost:5174",
        "http://localhost:5173.untrusted.example.com",
        "null",
    ] {
        for method in ["OPTIONS", "GET"] {
            let response = cors_request(&app, method, "/health", origin).await;

            assert_eq!(response.status(), StatusCode::OK);
            assert!(!response.headers().contains_key(ACCESS_CONTROL_ALLOW_ORIGIN));
        }
    }
}

#[tokio::test]
async fn configured_origins_replace_local_defaults() {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let cors = "https://todo.example.com"
        .parse::<CorsConfig>()
        .expect("a origem deveria ser válida");
    let app = build_app(
        database,
        HttpConfig {
            cors,
            ..HttpConfig::default()
        },
    );

    let response = cors_request(&app, "OPTIONS", "/tasks", "https://todo.example.com").await;
    assert_eq!(
        response.headers()[ACCESS_CONTROL_ALLOW_ORIGIN],
        "https://todo.example.com"
    );

    let response = cors_request(&app, "OPTIONS", "/tasks", "http://localhost:5173").await;
    assert!(!response.headers().contains_key(ACCESS_CONTROL_ALLOW_ORIGIN));
}

#[tokio::test]
async fn requests_without_origin_do_not_receive_allow_origin_header() {
    let app = test_app().await;
    let response = request(&app, "GET", "/health", "").await;

    assert_eq!(response.status(), StatusCode::OK);
    assert!(!response.headers().contains_key(ACCESS_CONTROL_ALLOW_ORIGIN));
}

#[tokio::test]
async fn normalized_origins_authorize_browser_requests() {
    for (configured, origin) in [
        ("http://LOCALHOST:80", "http://localhost"),
        ("https://TODO.EXAMPLE.COM:443", "https://todo.example.com"),
        ("http://[::1]:80", "http://[::1]"),
        ("http://[::1]:5173", "http://[::1]:5173"),
    ] {
        let database = open_database(":memory:")
            .await
            .expect("o banco deveria abrir");
        let cors = configured
            .parse::<CorsConfig>()
            .expect("a origem deveria ser válida");
        let app = build_app(
            database,
            HttpConfig {
                cors,
                ..HttpConfig::default()
            },
        );

        for method in ["OPTIONS", "GET"] {
            let response = cors_request(&app, method, "/health", origin).await;
            assert_eq!(response.status(), StatusCode::OK);
            assert_eq!(response.headers()[ACCESS_CONTROL_ALLOW_ORIGIN], origin);
        }
        let response = cors_request(&app, "GET", "/health", "https://untrusted.example.com").await;
        assert!(!response.headers().contains_key(ACCESS_CONTROL_ALLOW_ORIGIN));
    }
}
`}</Code>
              <p>Este arquivo verifica 6 cenários, entre eles <code>preflight_allows_local_frontends_and_explicit_methods_and_headers</code>, <code>allowed_origin_can_read_success_and_error_responses</code>, <code>unknown_origins_receive_no_cors_authorization</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Host e Origin na mesma requisição">{`Host: 127.0.0.1:8000       → para onde foi a chamada
Origin: http://localhost:5173 → de onde saiu a chamada no navegador
`}</CodeExample>
            <p>O teste de host confirma os destinos aceitos. No preflight, o navegador usa <code>OPTIONS</code> e cabeçalhos para perguntar se a origem, o método e os cabeçalhos são permitidos.</p>
            <p>Com os testes de origem escritos, crie a pasta dos casos de host na raiz do projeto. Vamos verificar a autoridade enviada na requisição e os destinos aceitos pela configuração.</p>
            <Code language="bash">{`mkdir -p src/app/tests/hosts
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/app/tests/hosts</code>.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>cors</code>, <code>fallbacks</code>, <code>hosts</code>, <code>limits</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod cors;
mod fallbacks;
mod hosts;
mod limits;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente <code>hosts</code> e preserve os módulos das etapas anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/hosts/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authorities</code>, <code>configuration</code>, <code>mutations</code>, <code>requests</code>, <code>schemas</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/hosts/mod.rs" checkpoint>{`mod authorities;
mod configuration;
mod mutations;
mod requests;
mod schemas;
mod support;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>authorities</code>, <code>configuration</code>, <code>mutations</code>, <code>requests</code>, <code>schemas</code>, <code>support</code>.</p>
            </Subchapter>
            <Glossary terms={["cors", "http_tests", "middleware"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Os casos de CORS já exercitaram a origem. Agora trabalhe com as autoridades da requisição e confira quais destinos passam pelo controle de host.</p>
            <Subchapter title={<code>src/app/tests/hosts/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/app/tests/hosts/support.rs" checkpoint>{`use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
    response::Response,
};
use serde_json::json;
use tower::ServiceExt;

use crate::app::tests::support::{json_body, test_bearer};

pub fn host_request(method: &str, uri: &str, hosts: &[&str], body: &str) -> Request<Body> {
    let mut request = Request::builder()
        .method(method)
        .uri(uri)
        .header("content-type", "application/json")
        .header("authorization", test_bearer());
    for host in hosts {
        request = request.header("host", *host);
    }
    request
        .body(Body::from(body.to_string()))
        .expect("a requisição deveria ser válida")
}

pub async fn send(app: &Router, request: Request<Body>) -> Response {
    app.clone()
        .oneshot(request)
        .await
        .expect("o roteador deveria responder")
}

pub async fn assert_rejected(response: Response, status: StatusCode) {
    assert_eq!(response.status(), status);
    let expected = if status == StatusCode::FORBIDDEN {
        json!({"code": "host_not_allowed", "message": "host não permitido"})
    } else {
        json!({"code": "invalid_host", "message": "host da requisição inválido"})
    };
    assert_eq!(json_body(response).await, expected);
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/hosts/authorities.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/hosts/authorities.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/hosts/authorities.rs" checkpoint>{`use crate::app::tests::{
    hosts::support::{assert_rejected, host_request, send},
    support::test_app,
};
use axum::http::StatusCode;

use axum::http::Version;

#[tokio::test]
async fn validates_absolute_uri_and_rejects_conflicting_authorities() {
    let app = test_app().await;
    for (uri, host) in [
        ("http://attacker.example/lists", "localhost"),
        ("http://localhost/lists", "attacker.example"),
        ("http://localhost/health", "127.0.0.1"),
        ("http://localhost:8000/health", "localhost:9000"),
        ("http://user@localhost/health", "localhost"),
    ] {
        assert_rejected(
            send(&app, host_request("GET", uri, &[host], "")).await,
            StatusCode::BAD_REQUEST,
        )
        .await;
    }
    for (uri, host) in [
        ("http://LOCALHOST/health", "localhost:80"),
        ("https://localhost:443/health", "localhost"),
        ("http://[0:0:0:0:0:0:0:1]/health", "[::1]:80"),
    ] {
        assert_eq!(
            send(&app, host_request("GET", uri, &[host], ""))
                .await
                .status(),
            StatusCode::OK
        );
    }
    assert_rejected(
        send(
            &app,
            host_request(
                "GET",
                "http://attacker.example/health",
                &["attacker.example"],
                "",
            ),
        )
        .await,
        StatusCode::FORBIDDEN,
    )
    .await;
}

#[tokio::test]
async fn validates_http2_authority_without_requiring_a_host_header() {
    let app = test_app().await;
    for (uri, status) in [
        ("http://localhost/health", StatusCode::OK),
        ("http://attacker.example/health", StatusCode::FORBIDDEN),
    ] {
        let mut request = host_request("GET", uri, &[], "");
        *request.version_mut() = Version::HTTP_2;
        let response = send(&app, request).await;
        assert_eq!(response.status(), status);
    }
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>validates_absolute_uri_and_rejects_conflicting_authorities</code>, <code>validates_http2_authority_without_requiring_a_host_header</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/hosts/configuration.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/hosts/configuration.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/hosts/configuration.rs" checkpoint>{`use crate::{
    app::{
        router::build_app,
        tests::hosts::support::{assert_rejected, host_request, send},
    },
    config::http::HttpConfig,
    infra::{database::sqlite::open_database, http::hosts::HostsConfig},
};
use axum::http::StatusCode;

#[tokio::test]
async fn configured_hosts_replace_defaults_independently_of_cors() {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let hosts = "api.example"
        .parse::<HostsConfig>()
        .expect("a configuração deveria ser válida");
    let app = build_app(
        database,
        HttpConfig {
            hosts,
            ..HttpConfig::default()
        },
    );
    assert_eq!(
        send(
            &app,
            host_request("GET", "/health", &["API.EXAMPLE:8000"], "")
        )
        .await
        .status(),
        StatusCode::OK
    );
    assert_rejected(
        send(&app, host_request("GET", "/health", &["localhost"], "")).await,
        StatusCode::FORBIDDEN,
    )
    .await;
}
`}</Code>
              <p>O teste <code>configured_hosts_replace_defaults_independently_of_cors</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/hosts/mutations.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/hosts/mutations.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/hosts/mutations.rs" checkpoint>{`use crate::app::tests::{
    hosts::support::{assert_rejected, host_request, send},
    support::{create_list_id, json_body, request, test_app},
};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn rejected_hosts_cannot_read_or_modify_lists_and_tasks() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let body = json!({"list_id": list_id, "name": "Estudar"}).to_string();
    let created = request(&app, "POST", "/tasks", &body).await;
    assert_eq!(created.status(), StatusCode::CREATED);
    let task = json_body(created).await;
    let task_id = task["id"].as_str().expect("a tarefa deveria ter ID");
    let list_path = format!("/lists/{list_id}");
    let tasks_path = format!("/lists/{list_id}/tasks");
    let task_path = format!("/tasks/{task_id}");
    let lists_before = json_body(request(&app, "GET", "/lists", "").await).await;
    let tasks_before = json_body(request(&app, "GET", &tasks_path, "").await).await;

    for path in ["/lists", &list_path, &tasks_path] {
        assert_rejected(
            send(&app, host_request("GET", path, &["attacker.example"], "")).await,
            StatusCode::FORBIDDEN,
        )
        .await;
    }
    for hosts in [vec!["attacker.example"], vec![]] {
        let status = if hosts.is_empty() {
            StatusCode::BAD_REQUEST
        } else {
            StatusCode::FORBIDDEN
        };
        for (method, path, body) in [
            ("POST", "/lists", r#"{"name":"Indevida"}"#),
            ("PUT", &list_path, r#"{"name":"Alterada"}"#),
            ("DELETE", &list_path, ""),
            ("POST", "/tasks", body.as_str()),
            (
                "PUT",
                &task_path,
                r#"{"name":"Alterada","description":"Alterada"}"#,
            ),
            ("DELETE", &task_path, ""),
        ] {
            assert_rejected(
                send(&app, host_request(method, path, &hosts, body)).await,
                status,
            )
            .await;
        }
    }

    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        lists_before
    );
    assert_eq!(
        json_body(request(&app, "GET", &tasks_path, "").await).await,
        tasks_before
    );
}
`}</Code>
              <p>O teste <code>rejected_hosts_cannot_read_or_modify_lists_and_tasks</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/hosts/requests.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/hosts/requests.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/hosts/requests.rs" checkpoint>{`use crate::app::tests::{
    hosts::support::{assert_rejected, host_request, send},
    support::test_app,
};
use axum::http::StatusCode;

use axum::http::{HeaderValue, header::HOST};

#[tokio::test]
async fn accepts_local_hosts_with_ports_and_normalized_names() {
    let app = test_app().await;
    for host in [
        "localhost",
        "LOCALHOST:8000",
        "localhost.",
        "127.0.0.1:8123",
        "[::1]",
        "[0:0:0:0:0:0:0:1]:8000",
    ] {
        let response = send(&app, host_request("GET", "/health", &[host], "")).await;
        assert_eq!(response.status(), StatusCode::OK, "host: {host}");
    }
}

#[tokio::test]
async fn rejects_unknown_hosts_on_routes_fallbacks_and_cors_preflights() {
    let app = test_app().await;
    for host in [
        "attacker.example",
        "localhost.attacker.example",
        "127.0.0.1.attacker.example",
    ] {
        for (method, path) in [
            ("GET", "/health"),
            ("GET", "/openapi.json"),
            ("GET", "/lists"),
            ("GET", "/unknown"),
            ("OPTIONS", "/tasks"),
        ] {
            let mut request = host_request(method, path, &[host], "");
            request
                .headers_mut()
                .insert("origin", HeaderValue::from_static("http://localhost:5173"));
            request.headers_mut().insert(
                "access-control-request-method",
                HeaderValue::from_static("POST"),
            );
            assert_rejected(send(&app, request).await, StatusCode::FORBIDDEN).await;
        }
    }
}

#[tokio::test]
async fn rejects_missing_duplicate_and_malformed_hosts() {
    let app = test_app().await;
    for hosts in [
        vec![],
        vec!["localhost", "localhost"],
        vec!["localhost", "attacker.example"],
        vec![""],
        vec!["localhost:"],
        vec!["localhost:abc"],
        vec!["localhost:65536"],
        vec!["localhost:+80"],
        vec!["user@localhost"],
        vec!["%6cocalhost"],
        vec!["localhost,localhost"],
        vec!["[invalid]"],
        vec!["[::1]:abc"],
    ] {
        assert_rejected(
            send(&app, host_request("GET", "/health", &hosts, "")).await,
            StatusCode::BAD_REQUEST,
        )
        .await;
    }
    let mut request = host_request("GET", "/health", &[], "");
    request.headers_mut().insert(
        HOST,
        HeaderValue::from_bytes(b"\\xff").expect("o valor deveria ser representável"),
    );
    assert_rejected(send(&app, request).await, StatusCode::BAD_REQUEST).await;
}

#[tokio::test]
async fn forwarded_headers_and_origin_do_not_override_host_validation() {
    let app = test_app().await;
    let mut request = host_request("GET", "/lists", &["attacker.example"], "");
    for (name, value) in [
        ("x-forwarded-host", "localhost"),
        ("forwarded", "host=localhost"),
        ("origin", "http://localhost:5173"),
        ("sec-fetch-site", "same-origin"),
    ] {
        request
            .headers_mut()
            .insert(name, HeaderValue::from_static(value));
    }
    assert_rejected(send(&app, request).await, StatusCode::FORBIDDEN).await;
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>accepts_local_hosts_with_ports_and_normalized_names</code>, <code>rejects_unknown_hosts_on_routes_fallbacks_and_cors_preflights</code>, <code>rejects_missing_duplicate_and_malformed_hosts</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/hosts/schemas.rs</code>}>
              <p>Os clientes podem depender do OpenAPI. Confira que os campos e restrições documentados correspondem ao que as rotas realmente aceitam e devolvem.</p>
              <Code language="rust" path="src/app/tests/hosts/schemas.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
use serde_json::json;

#[tokio::test]
async fn all_operations_document_host_rejections() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    for (path, methods) in [
        ("/lists", &["get", "post"][..]),
        ("/lists/{id}", &["get", "put", "delete"][..]),
        ("/tasks", &["post"][..]),
        ("/tasks/{id}", &["put", "delete"][..]),
        ("/lists/{id}/tasks", &["get"][..]),
    ] {
        for method in methods {
            for status in ["400", "403"] {
                assert_eq!(
                    document["paths"][path][method]["responses"][status]["content"]["application/json"]
                        ["schema"]["$ref"],
                    "#/components/schemas/ErrorResponse",
                    "{method} {path} deveria documentar {status}"
                );
            }
        }
    }
    let codes = document["components"]["schemas"]["ErrorCode"]["enum"]
        .as_array()
        .expect("os códigos deveriam ser documentados");
    for code in ["invalid_host", "host_not_allowed"] {
        assert!(codes.contains(&json!(code)), "código ausente: {code}");
    }
}
`}</Code>
              <p>O teste <code>all_operations_document_host_rejections</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "cors", "middleware", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Agora observe a API sob espera e carga. Primeiro teste disponibilidade e prazos nos arquivos abaixo. Depois reúna os cenários que ocupam vagas simultaneamente.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>availability</code>, <code>cors</code>, <code>deadlines</code>, <code>fallbacks</code>, <code>hosts</code>, <code>limits</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod availability;
mod cors;
mod deadlines;
mod fallbacks;
mod hosts;
mod limits;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente os testes de disponibilidade e de prazos aos módulos anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/availability.rs</code>}>
              <p>Prepare uma condição de indisponibilidade e depois remova-a. Confira a resposta de falha e se a próxima chamada volta a funcionar.</p>
              <Code language="rust" path="src/app/tests/availability.rs" checkpoint>{`use crate::{
    app::{
        router::build_app,
        tests::support::{json_body, request, test_app},
    },
    config::http::HttpConfig,
    features::{
        list::app::interfaces::list_repository::ListRepositoryError,
        task::app::interfaces::task_repository::TaskRepositoryError,
    },
    infra::{database::sqlite::test_support::owned_test_database_at, http::error::ApiError},
    shared::test_support::TEST_USER_ID,
};

use axum::response::IntoResponse;
use axum::{http::StatusCode, response::Response};
use serde_json::{Value, json};

async fn assert_unavailable(response: Response) {
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(
        json_body(response).await,
        json!({
            "code": "service_unavailable",
            "message": "banco temporariamente ocupado; tente novamente"
        })
    );
}

async fn check_busy_write(path: &str, body: Value) {
    let directory = tempfile::tempdir().unwrap();
    let database_path = directory.path().join("busy.db");
    let database = owned_test_database_at(database_path.to_str().unwrap()).await;
    let app = build_app(database.clone(), HttpConfig::default());
    let fallback_id = uuid::Uuid::new_v4().to_string();
    let list_id = body["list_id"].as_str().unwrap_or(&fallback_id);
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES (?1, 'Escola', ?2)")
        .bind(list_id)
        .bind(TEST_USER_ID)
        .execute(&database)
        .await
        .expect("a lista inicial deveria ser criada");
    let transaction = database
        .begin_with("BEGIN IMMEDIATE")
        .await
        .expect("a transação deveria obter o bloqueio de escrita");

    assert_unavailable(request(&app, "POST", path, &body.to_string()).await).await;

    transaction
        .rollback()
        .await
        .expect("a transação de teste deveria ser desfeita");
    let response = request(&app, "POST", path, &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    database.close().await;
}

#[tokio::test]
async fn busy_list_write_returns_503_and_recovers_after_lock_release() {
    check_busy_write("/lists", json!({"name": "Compras"})).await;
}

#[tokio::test]
async fn busy_task_write_returns_503_and_recovers_after_lock_release() {
    check_busy_write(
        "/tasks",
        json!({"list_id": uuid::Uuid::new_v4().to_string(), "name": "Estudar"}),
    )
    .await;
}

#[tokio::test]
async fn pool_timeout_returns_503_without_exposing_database_details() {
    let list_error = ListRepositoryError::from(sqlx::Error::PoolTimedOut);
    assert!(matches!(&list_error, ListRepositoryError::Busy(_)));
    assert_unavailable(ApiError::from(list_error).into_response()).await;

    let task_error = TaskRepositoryError::from(sqlx::Error::PoolTimedOut);
    assert!(matches!(&task_error, TaskRepositoryError::Busy(_)));
    assert_unavailable(ApiError::from(task_error).into_response()).await;
}

#[tokio::test]
async fn all_database_operations_document_503() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;

    for (path, methods) in [
        ("/lists", &["get", "post"][..]),
        ("/lists/{id}", &["get", "put", "delete"][..]),
        ("/tasks", &["post"][..]),
        ("/tasks/{id}", &["put", "delete"][..]),
        ("/lists/{id}/tasks", &["get"][..]),
    ] {
        for method in methods {
            assert_eq!(
                document["paths"][path][method]["responses"]["503"]["content"]["application/json"]
                    ["schema"]["$ref"],
                "#/components/schemas/ErrorResponse",
                "{method} {path} deveria documentar a resposta 503"
            );
        }
    }
}

#[tokio::test]
async fn exhausted_pool_returns_503_and_recovers_when_a_connection_is_returned() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("pool.db");
    let pool = owned_test_database_at(path.to_str().unwrap()).await;
    let app = build_app(pool.clone(), HttpConfig::default());
    let mut loans = Vec::new();
    for _ in 0..crate::config::database::POOL_SIZE {
        loans.push(pool.acquire().await.expect("deveria haver vaga"));
    }

    assert_unavailable(request(&app, "GET", "/lists", "").await).await;
    drop(loans.pop());
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    drop(loans);
    pool.close().await;
}
`}</Code>
              <p>Este arquivo verifica 5 cenários, entre eles <code>busy_list_write_returns_503_and_recovers_after_lock_release</code>, <code>busy_task_write_returns_503_and_recovers_after_lock_release</code>, <code>pool_timeout_returns_503_without_exposing_database_details</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/deadlines.rs</code>}>
              <p>Mantenha a chamada em andamento e avance o relógio de teste. Isso mostra se o prazo atua mesmo quando há leitura parcial.</p>
              <Code language="rust" path="src/app/tests/deadlines.rs" checkpoint>{`use crate::app::tests::support::{
    default_page, json_body, request, seeded_app, test_app, test_bearer,
};

use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
};
use futures_util::{StreamExt, stream};
use serde_json::json;
use std::{io, time::Duration};
use tokio::{sync::oneshot, time};
use tower::ServiceExt;

async fn assert_deadline(app: &Router, method: &str, path: &str, body: Body) {
    let (started_tx, started_rx) = oneshot::channel();
    let mut started_tx = Some(started_tx);
    let mut stream = body.into_data_stream();
    let body = Body::from_stream(stream::poll_fn(move |context| {
        let result = stream.poll_next_unpin(context);
        if let Some(started_tx) = started_tx.take() {
            started_tx
                .send(())
                .expect("o teste deveria aguardar o corpo");
        }
        result
    }));
    let request = Request::builder()
        .method(method)
        .uri(path)
        .header("host", "localhost")
        .header("content-type", "application/json")
        .header("authorization", test_bearer())
        .body(body)
        .expect("a requisição deveria ser válida");
    let started = time::Instant::now();
    let response = tokio::spawn(app.clone().oneshot(request));

    // A autenticação usa a thread do SQLite antes de o handler ler o corpo.
    started_rx
        .await
        .expect("a leitura do corpo deveria iniciar");
    time::pause();
    let response = response
        .await
        .expect("a tarefa da requisição deveria terminar")
        .expect("o roteador deveria responder");
    let elapsed = started.elapsed();
    time::resume();

    assert!(elapsed >= Duration::from_secs(10));
    assert!(elapsed < Duration::from_secs(11));
    assert_eq!(response.status(), StatusCode::REQUEST_TIMEOUT);
    assert_eq!(
        json_body(response).await,
        json!({
            "code": "request_timeout",
            "message": "o corpo da requisição deve ser recebido em até 10 segundos"
        })
    );
}

#[tokio::test]
async fn incomplete_bodies_timeout_on_create_and_update_routes() {
    let (app, list, task) = seeded_app().await;
    let list_path = format!("/lists/{}", list["id"].as_str().expect("ID da lista"));
    let task_path = format!("/tasks/{}", task["id"].as_str().expect("ID da tarefa"));
    for (method, path) in [
        ("POST", "/lists"),
        ("PUT", &list_path),
        ("POST", "/tasks"),
        ("PUT", &task_path),
    ] {
        let body = Body::from_stream(stream::pending::<Result<String, io::Error>>());
        assert_deadline(&app, method, path, body).await;
    }
    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        default_page(json!([list]))
    );
    let path = format!(
        "/lists/{}/tasks",
        task["list_id"].as_str().expect("ID da lista")
    );
    assert_eq!(
        json_body(request(&app, "GET", &path, "").await).await,
        default_page(json!([task]))
    );
}

#[tokio::test]
async fn receiving_chunks_does_not_reset_body_deadline() {
    let app = test_app().await;
    let chunks = stream::unfold((), |()| async {
        tokio::time::sleep(Duration::from_secs(3)).await;
        Some((Ok::<_, io::Error>(" "), ()))
    });
    assert_deadline(&app, "POST", "/lists", Body::from_stream(chunks)).await;
}

#[tokio::test]
async fn json_routes_document_request_timeout() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    for (path, method) in [
        ("/lists", "post"),
        ("/lists/{id}", "put"),
        ("/tasks", "post"),
        ("/tasks/{id}", "put"),
    ] {
        assert_eq!(
            document["paths"][path][method]["responses"]["408"]["content"]["application/json"]["schema"]
                ["$ref"],
            "#/components/schemas/ErrorResponse"
        );
    }
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>incomplete_bodies_timeout_on_create_and_update_routes</code>, <code>receiving_chunks_does_not_reset_body_deadline</code>, <code>json_routes_document_request_timeout</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <p>Com os prazos cobertos, crie a pasta de concorrência na raiz do projeto. O arquivo de apoio prepara as requisições simultâneas que os cenários de capacidade e recuperação usam.</p>
            <Code language="bash">{`mkdir -p src/app/tests/concurrency
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/app/tests/concurrency</code>.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>availability</code>, <code>concurrency</code>, <code>cors</code>, <code>deadlines</code>, <code>fallbacks</code>, <code>hosts</code>, <code>limits</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod authentication;
mod availability;
mod concurrency;
mod cors;
mod deadlines;
mod fallbacks;
mod hosts;
mod limits;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente <code>concurrency</code> e preserve os módulos das etapas anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/concurrency/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>capacity</code>, <code>recovery</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/concurrency/mod.rs" checkpoint>{`mod capacity;
mod recovery;
mod support;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>capacity</code>, <code>recovery</code>, <code>support</code>.</p>
            </Subchapter>
            <Glossary terms={["tests", "tokio", "middleware"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Os testes de disponibilidade e prazo já exercitaram falhas individuais. Agora acompanhe várias requisições disputando as vagas do mesmo router.</p>
            <Subchapter title={<code>src/app/tests/concurrency/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/app/tests/concurrency/support.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_bearer};
use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
    response::Response,
};
use futures_util::stream;
use serde_json::json;
use std::{io, task::Poll, time::Duration};
use tokio::{sync::mpsc, task::JoinHandle};
use tower::ServiceExt;

pub async fn occupy_capacity(app: &Router) -> Vec<JoinHandle<Response>> {
    let (sender, mut receiver) = mpsc::channel(32);
    let mut handles = Vec::new();
    for index in 0..32 {
        let sender = sender.clone();
        let mut started = false;
        let body = Body::from_stream(stream::poll_fn(move |_| {
            if !started {
                sender
                    .try_send(())
                    .expect("a leitura deveria ser sinalizada");
                started = true;
            }
            Poll::<Option<Result<String, io::Error>>>::Pending
        }));
        let request = Request::builder()
            .method("POST")
            .uri(if index % 2 == 0 { "/lists" } else { "/tasks" })
            .header("host", "localhost")
            .header("content-type", "application/json")
            .header("authorization", test_bearer())
            .body(body)
            .expect("a requisição deveria ser válida");
        let app = app.clone();
        handles.push(tokio::spawn(async move {
            app.oneshot(request)
                .await
                .expect("o roteador deveria responder")
        }));
    }
    for _ in 0..32 {
        tokio::time::timeout(Duration::from_secs(2), receiver.recv())
            .await
            .expect("as requisições deveriam iniciar")
            .expect("a leitura deveria ser sinalizada");
    }
    handles
}

pub async fn assert_overloaded(app: &Router) {
    let response = tokio::time::timeout(Duration::from_secs(2), request(app, "GET", "/lists", ""))
        .await
        .expect("o excesso deveria ser rejeitado sem fila de espera");
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(
        json_body(response).await,
        json!({"code":"overloaded","message":"API ocupada; tente novamente"})
    );
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/concurrency/capacity.rs</code>}>
              <p>Ocupe as vagas previstas e tente uma operação adicional. Assim o cenário chega de fato ao limite que pretende testar.</p>
              <Code language="rust" path="src/app/tests/concurrency/capacity.rs" checkpoint>{`use crate::app::tests::{
    concurrency::support::{assert_overloaded, occupy_capacity},
    support::{request, test_app},
};
use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use tower::ServiceExt;

#[tokio::test]
async fn routes_share_32_slots_and_cancellation_releases_capacity() {
    let app = test_app().await;
    let mut handles = occupy_capacity(&app).await;
    assert_overloaded(&app).await;

    // CORS continua envolvendo o limite; preflights não ocupam vagas de handlers.
    for (method, status) in [
        ("GET", StatusCode::SERVICE_UNAVAILABLE),
        ("OPTIONS", StatusCode::OK),
    ] {
        let request = Request::builder()
            .method(method)
            .uri("/lists")
            .header("host", "localhost")
            .header("origin", "http://localhost:5173")
            .header("access-control-request-method", "POST")
            .body(Body::empty())
            .expect("a requisição deveria ser válida");
        let response = app
            .clone()
            .oneshot(request)
            .await
            .expect("o roteador deveria responder");
        assert_eq!(response.status(), status);
        assert_eq!(
            response.headers()["access-control-allow-origin"],
            "http://localhost:5173"
        );
    }

    let cancelled = handles.pop().expect("deveria haver uma requisição");
    cancelled.abort();
    assert!(
        cancelled
            .await
            .expect_err("a tarefa deveria ser cancelada")
            .is_cancelled()
    );
    assert_eq!(
        request(&app, "GET", "/lists", "").await.status(),
        StatusCode::OK
    );
    for handle in handles {
        handle.abort();
        let _ = handle.await;
    }
}
`}</Code>
              <p>O teste <code>routes_share_32_slots_and_cancellation_releases_capacity</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/concurrency/recovery.rs</code>}>
              <p>Provoque uma falha enquanto há uma vaga emprestada. Observe se a capacidade volta a ficar disponível depois que a operação termina.</p>
              <Code language="rust" path="src/app/tests/concurrency/recovery.rs" checkpoint>{`use crate::app::tests::{
    concurrency::support::{assert_overloaded, occupy_capacity},
    support::{request, test_app},
};
use axum::http::StatusCode;
use std::time::Duration;

#[tokio::test]
async fn success_and_validation_errors_do_not_leak_capacity() {
    let app = test_app().await;
    for _ in 0..40 {
        assert_eq!(
            request(&app, "POST", "/lists", r#"{"name":" "}"#)
                .await
                .status(),
            StatusCode::BAD_REQUEST
        );
        assert_eq!(
            request(&app, "POST", "/lists", r#"{"name":"Compras"}"#)
                .await
                .status(),
            StatusCode::CREATED
        );
    }
    assert_eq!(
        request(&app, "GET", "/lists", "").await.status(),
        StatusCode::OK
    );
}

#[tokio::test]
async fn body_timeouts_release_all_request_slots() {
    let app = test_app().await;
    let handles = occupy_capacity(&app).await;
    assert_overloaded(&app).await;
    tokio::time::pause();
    tokio::time::advance(Duration::from_secs(10)).await;
    for handle in handles {
        assert_eq!(
            handle.await.expect("a tarefa deveria terminar").status(),
            StatusCode::REQUEST_TIMEOUT
        );
    }
    tokio::time::resume();
    assert_eq!(
        request(&app, "GET", "/lists", "").await.status(),
        StatusCode::OK
    );
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>success_and_validation_errors_do_not_leak_capacity</code>, <code>body_timeouts_release_all_request_slots</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Meça rejeição e recuperação">{`Ocupe as vagas → nova chamada é recusada → libere uma vaga → nova chamada é atendida
`}</CodeExample>
            <p>Quando um erro ou prazo encerra uma chamada, a vaga precisa voltar para outras requisições. A chamada final comprova essa recuperação.</p>
            <Glossary terms={["http_tests", "middleware", "tokio"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Os cenários anteriores conferem as respostas que o cliente recebe. Agora crie na raiz do projeto a pasta dos testes de logs para verificar o que fica registrado no servidor.</p>
            <Code language="bash">{`mkdir -p src/app/tests/request_logs
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/app/tests/request_logs</code>.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>availability</code>, <code>concurrency</code>, <code>cors</code>, <code>deadlines</code>, <code>fallbacks</code>, <code>hosts</code>, <code>limits</code>, <code>lists</code>, <code>ownership</code>, <code>pagination</code>, <code>refresh</code>, <code>request_logs</code>, <code>request_validation</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod authentication;
mod availability;
mod concurrency;
mod cors;
mod deadlines;
mod fallbacks;
mod hosts;
mod limits;
mod lists;
mod ownership;
mod pagination;
mod refresh;
mod request_logs;
mod request_validation;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Acrescente <code>request_logs</code> para incluir os testes deste capítulo. Preserve as declarações anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/request_logs/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>logging</code>, <code>paths</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/request_logs/mod.rs" checkpoint>{`mod logging;
mod paths;
mod support;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>logging</code>, <code>paths</code>, <code>support</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/request_logs/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/app/tests/request_logs/support.rs" checkpoint>{`use std::{
    io,
    sync::{Arc, Mutex, Once},
};
use tracing_subscriber::EnvFilter;

#[derive(Clone, Default)]
pub struct LogOutput(Arc<Mutex<Vec<u8>>>);

impl io::Write for LogOutput {
    fn write(&mut self, bytes: &[u8]) -> io::Result<usize> {
        self.0
            .lock()
            .expect("o buffer de logs deveria estar disponível")
            .extend_from_slice(bytes);
        Ok(bytes.len())
    }

    fn flush(&mut self) -> io::Result<()> {
        Ok(())
    }
}

impl LogOutput {
    pub fn text(&self) -> String {
        String::from_utf8(
            self.0
                .lock()
                .expect("o buffer deveria estar disponível")
                .clone(),
        )
        .expect("os logs deveriam ser UTF-8")
    }
}

pub fn subscriber(output: LogOutput, directives: &str) -> impl tracing::Subscriber + Send + Sync {
    initialize_test_tracing();

    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_new(directives).expect("o filtro deveria ser válido"))
        .with_ansi(false)
        .without_time()
        .with_writer(move || output.clone())
        .finish()
}

fn initialize_test_tracing() {
    static INITIALIZE: Once = Once::new();

    INITIALIZE.call_once(|| {
        // O registry global é silencioso e mantém os callsites ativos quando outros
        // testes em paralelo emitem eventos fora dos subscribers locais de captura.
        tracing::subscriber::set_global_default(tracing_subscriber::registry())
            .expect("o subscriber global de testes deveria ser inicializado uma única vez");
    });
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/request_logs/logging.rs</code>}>
              <p>Capture eventos num destino controlado para conferir o que foi escrito na conclusão de uma requisição.</p>
              <Code language="rust" path="src/app/tests/request_logs/logging.rs" checkpoint>{`use crate::{
    app::tests::{
        request_logs::support::{LogOutput, subscriber},
        support::{request, test_app, test_bearer},
    },
    infra::http::{error::ApiError, trace},
};
use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
};
use std::io;
use tower::ServiceExt;
use tracing::instrument::WithSubscriber;

#[tokio::test]
async fn request_log_has_method_path_status_and_latency_without_request_contents() {
    let app = test_app().await;
    let output = LogOutput::default();
    let request = Request::builder()
        .method("POST")
        .uri("/lists?private_query=hidden")
        .header("host", "localhost")
        .header("content-type", "application/json")
        .header("authorization", test_bearer())
        .header("x-private-header", "hidden-header-value")
        .body(Body::from(r#"{"name":"private-body-value"}"#))
        .expect("a requisição deveria ser válida");

    let response = app
        .oneshot(request)
        .with_subscriber(subscriber(output.clone(), "info"))
        .await
        .expect("o roteador deveria responder");

    assert_eq!(response.status(), StatusCode::CREATED);
    let logs = output.text();
    for field in ["method=POST", "path=/lists", "status=201", "latency_ms="] {
        assert!(logs.contains(field), "campo ausente: {field}; logs: {logs}");
    }
    for content in ["private_query", "hidden-header-value", "private-body-value"] {
        assert!(
            !logs.contains(content),
            "conteúdo indevido nos logs: {content}"
        );
    }
}

#[tokio::test]
async fn internal_error_is_logged_in_request_span() {
    let app = Router::new()
        .route(
            "/failure",
            axum::routing::get(|| async {
                ApiError::Internal(Box::new(io::Error::other("falha simulada no banco")))
            }),
        )
        .layer(trace::layer());
    let output = LogOutput::default();

    let response = request(&app, "GET", "/failure", "")
        .with_subscriber(subscriber(output.clone(), "info"))
        .await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);
    let logs = output.text();
    let error = logs
        .lines()
        .find(|line| line.contains("erro interno ao atender requisição"))
        .expect("o erro interno deveria ser registrado");
    assert!(error.contains("method=GET"));
    assert!(error.contains("path=/failure"));
    assert!(
        logs.contains("status=500"),
        "resposta ausente nos logs: {logs}"
    );
}

#[tokio::test]
async fn warn_filter_suppresses_info_request_logs() {
    let app = test_app().await;
    let output = LogOutput::default();

    let response = request(&app, "GET", "/health", "")
        .with_subscriber(subscriber(output.clone(), "warn"))
        .await;

    assert_eq!(response.status(), StatusCode::OK);
    assert!(output.text().is_empty());
}

#[test]
fn captures_event_first_used_on_thread_without_local_subscriber() {
    fn emit_probe() {
        tracing::info!("evento de diagnóstico do teste");
    }

    let output = LogOutput::default();
    let dispatch = tracing::Dispatch::new(subscriber(output.clone(), "info"));

    std::thread::spawn(emit_probe)
        .join()
        .expect("a thread sem captura local deveria terminar");
    assert!(output.text().is_empty());

    tracing::dispatcher::with_default(&dispatch, emit_probe);

    assert!(output.text().contains("evento de diagnóstico do teste"));
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>request_log_has_method_path_status_and_latency_without_request_contents</code>, <code>internal_error_is_logged_in_request_span</code>, <code>warn_filter_suppresses_info_request_logs</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/request_logs/paths.rs</code>}>
              <p>Use caminhos com identificadores e caminhos desconhecidos para verificar como cada um é representado no log.</p>
              <Code language="rust" path="src/app/tests/request_logs/paths.rs" checkpoint>{`use crate::app::tests::{
    request_logs::support::{LogOutput, subscriber},
    support::{request, test_app},
};
use axum::http::StatusCode;
use tracing::instrument::WithSubscriber;

#[tokio::test]
async fn parameterized_routes_log_patterns_without_resource_ids() {
    let app = test_app().await;
    let id = uuid::Uuid::new_v4().to_string();
    for (method, path, pattern, body, status) in [
        ("GET", format!("/lists/{id}"), "/lists/{id}", "", 404),
        (
            "PUT",
            format!("/tasks/{id}"),
            "/tasks/{id}",
            r#"{"name":"Estudar"}"#,
            404,
        ),
        ("PATCH", format!("/lists/{id}"), "/lists/{id}", "", 405),
    ] {
        let output = LogOutput::default();
        let response = request(&app, method, &path, body)
            .with_subscriber(subscriber(output.clone(), "info"))
            .await;

        assert_eq!(response.status().as_u16(), status);
        let logs = output.text();
        for field in [
            format!("path={pattern}"),
            format!("method={method}"),
            format!("status={status}"),
            "latency_ms=".to_string(),
        ] {
            assert!(
                logs.contains(&field),
                "campo ausente: {field}; logs: {logs}"
            );
        }
        assert!(
            !logs.contains(&id),
            "o ID não deveria ser registrado: {logs}"
        );
    }
}

#[tokio::test]
async fn unknown_paths_use_a_fixed_marker_regardless_of_length() {
    let app = test_app().await;
    for path in [
        "/private-unknown-path".to_string(),
        format!("/{}", "a".repeat(50_000)),
    ] {
        let output = LogOutput::default();
        let response = request(&app, "GET", &path, "")
            .with_subscriber(subscriber(output.clone(), "info"))
            .await;

        assert_eq!(response.status(), StatusCode::NOT_FOUND);
        let logs = output.text();
        for field in [
            "method=GET",
            "path=<unmatched>",
            "status=404",
            "latency_ms=",
        ] {
            assert!(logs.contains(field), "campo ausente: {field}; logs: {logs}");
        }
        assert!(!logs.contains(&path));
        assert!(
            logs.len() < 1024,
            "o caminho desconhecido não deveria aumentar o log"
        );
    }
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>parameterized_routes_log_patterns_without_resource_ids</code>, <code>unknown_paths_use_a_fixed_marker_regardless_of_length</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Observe o log junto da chamada">{`Entrada: GET /lists/<id>, Authorization: Bearer ...
Log esperado: método, padrão /lists/{id}, status e latência
`}</CodeExample>
            <p>O teste captura os eventos em memória e confere o que foi emitido. O padrão da rota ajuda a depurar sem expor o ID do recurso nem credenciais.</p>
            <Glossary terms={["http_tests", "middleware", "tests"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Com o servidor rodando, consulte a descrição HTTP. Em seguida, pare o servidor e use o modo de exportação do binário para gerar o mesmo documento em arquivo sem inicializar o SQLite.</p>
            <Code language="bash">{`xh GET http://127.0.0.1:8000/openapi.json
`}</Code>
            <p>Confira paths, components e bearer_auth. Os schemas descrevem as estruturas enviadas e recebidas.</p>
            <Code language="bash">{`cargo run --bin todo-api -- export-openapi openapi.json
`}</Code>
            <p>O modo export-openapi escreve o contrato num arquivo na pasta atual. O separador -- envia o restante dos argumentos ao binário.</p>
            <Glossary terms={["openapi", "xh", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 259 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[11]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/app/tests/
├── availability.rs
├── cors.rs
├── deadlines.rs
├── fallbacks.rs
├── mod.rs
└── request_validation.rs
src/app/tests/concurrency/
├── capacity.rs
├── mod.rs
├── recovery.rs
└── support.rs
src/app/tests/hosts/
├── authorities.rs
├── configuration.rs
├── mod.rs
├── mutations.rs
├── requests.rs
├── schemas.rs
└── support.rs
src/app/tests/limits/
├── body.rs
├── fields.rs
├── mod.rs
└── schemas.rs
src/app/tests/pagination/
├── mod.rs
├── pages.rs
├── schemas.rs
├── support.rs
└── validation.rs
src/app/tests/request_logs/
├── logging.rs
├── mod.rs
├── paths.rs
└── support.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[12]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
