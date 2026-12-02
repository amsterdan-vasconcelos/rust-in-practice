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
  "Testar autorização, renovação e revogação",
  "Experimentar o fluxo com duas contas pelo xh"
]

const chapters = [
  { id: "declare-os-modulos", title: "1. Declare os módulos" },
  { id: "exercite-a-fronteira-de-propriedade", title: "2. Exercite a fronteira de propriedade" },
  { id: "teste-renovacao-e-encerramento", title: "3. Teste renovação e encerramento" },
  { id: "tente-ler-a-lista-com-outra-conta", title: "4. Tente ler a lista com outra conta" },
  { id: "confira-a-etapa-antes-de-continuar", title: "5. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "6. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "7. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("auth-tests")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Agora as rotas estão completas. Vamos tentar acessar dados de Lia como Rui, renovar a sessão de Lia e conferir se o logout revoga o acesso sem afetar a sessão de Rui.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Separe identidade, autorização e sessão ativa</p>
            <ol class="grid gap-1">
              <li>Use contas distintas para provar o isolamento.</li>
              <li>Passe pelo router para exercitar o mesmo middleware da API.</li>
              <li>Teste renovação e revogação com os tokens reais do cenário.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>lists</code>, <code>ownership</code>, <code>refresh</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod authentication;
mod lists;
mod ownership;
mod refresh;
mod signin;
mod signout;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>authentication</code>, <code>lists</code>, <code>ownership</code>, <code>refresh</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Use duas contas reais no mesmo router para testar que as consultas e alterações são filtradas. Depois confira também a proteção das rotas e os casos de token inválido.</p>
            <Subchapter title={<code>src/app/tests/ownership.rs</code>}>
              <p>Use duas contas para que a mesma requisição possa passar com a pessoa dona e falhar com a outra.</p>
              <Code language="rust" path="src/app/tests/ownership.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{
    json_body, register_bearer, request_with_authorization, test_app,
};

#[tokio::test]
async fn collections_and_mutations_are_scoped_to_the_user() {
    let app = test_app().await;
    let alice = register_bearer(&app, "alice@example.test").await;
    let bob = register_bearer(&app, "bob@example.test").await;

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Lista da Alice"}"#,
        Some(&alice),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;
    let list_id = list["id"].as_str().unwrap();
    let list_path = format!("/lists/{list_id}");
    let tasks_path = format!("{list_path}/tasks");

    let task_body = json!({"list_id": list_id, "name": "Tarefa da Alice"}).to_string();
    let response =
        request_with_authorization(&app, "POST", "/tasks", &task_body, Some(&alice)).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let task = json_body(response).await;
    let task_path = format!("/tasks/{}", task["id"].as_str().unwrap());

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Lista do Bob"}"#,
        Some(&bob),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let bob_list = json_body(response).await;

    for (authorization, own_list) in [(&alice, &list), (&bob, &bob_list)] {
        let response =
            request_with_authorization(&app, "GET", "/lists?limit=1", "", Some(authorization))
                .await;
        assert_eq!(response.status(), StatusCode::OK);
        let page = json_body(response).await;
        assert_eq!(page["items"], json!([own_list]));
        assert_eq!(page["pagination"]["has_more"], false);
    }

    for (method, path, body) in [
        ("GET", list_path.as_str(), ""),
        ("PUT", list_path.as_str(), r#"{"name":"Tentativa"}"#),
        ("DELETE", list_path.as_str(), ""),
        ("GET", tasks_path.as_str(), ""),
        ("POST", "/tasks", task_body.as_str()),
        ("PUT", task_path.as_str(), r#"{"name":"Tentativa"}"#),
        ("DELETE", task_path.as_str(), ""),
    ] {
        let response = request_with_authorization(&app, method, path, body, Some(&bob)).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{method} {path}");
        assert_eq!(json_body(response).await["code"], "not_found");
    }

    let response = request_with_authorization(&app, "GET", &list_path, "", Some(&alice)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, list);

    let response = request_with_authorization(&app, "GET", &tasks_path, "", Some(&alice)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await["items"], json!([task]));
}
`}</Code>
              <p>Crie as contas no próprio router e use os tokens de cada uma. As asserções comparam a leitura e as mudanças permitidas ao proprietário com o 404 devolvido à segunda conta e conferem os dados novamente depois da tentativa.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/authentication.rs</code>}>
              <p>Confirme que a camada de autenticação diferencia credenciais válidas das ausentes, vencidas ou incompatíveis.</p>
              <Code language="rust" path="src/app/tests/authentication.rs" checkpoint>{`use std::time::{SystemTime, UNIX_EPOCH};

use axum::http::{StatusCode, header::WWW_AUTHENTICATE};
use jsonwebtoken::{Algorithm, EncodingKey, Header, encode};
use serde_json::{Value, json};

use crate::{
    app::tests::support::{json_body, register_bearer, request_with_authorization, test_app},
    config::http::TEST_JWT_SECRET,
    infra::database::sqlite::test_support::TEST_SESSION_ID,
    shared::test_support::TEST_USER_ID,
};

const PROTECTED: [(&str, &str); 10] = [
    ("GET", "/lists"),
    ("POST", "/lists"),
    ("GET", "/lists/{id}"),
    ("PUT", "/lists/{id}"),
    ("DELETE", "/lists/{id}"),
    ("POST", "/tasks"),
    ("GET", "/lists/{id}/tasks"),
    ("PUT", "/tasks/{id}"),
    ("DELETE", "/tasks/{id}"),
    ("POST", "/signout"),
];

#[tokio::test]
async fn all_protected_operations_require_a_token() {
    let app = test_app().await;
    let id = uuid::Uuid::new_v4().to_string();

    for (method, pattern) in PROTECTED {
        let path = pattern.replace("{id}", &id);
        let response = request_with_authorization(&app, method, &path, "", None).await;

        assert_eq!(
            response.status(),
            StatusCode::UNAUTHORIZED,
            "{method} {path}"
        );
        assert_eq!(response.headers()[WWW_AUTHENTICATE], "Bearer");
        assert_eq!(json_body(response).await["code"], "unauthorized");
    }
}

#[tokio::test]
async fn rejects_invalid_expired_and_untrusted_tokens() {
    let app = test_app().await;
    let id = TEST_USER_ID;
    let sid = TEST_SESSION_ID.to_string();
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let future = now + 900;
    let jti = uuid::Uuid::new_v4().to_string();

    let signed = |algorithm, secret: &[u8], claims: Value| {
        let token = encode(
            &Header::new(algorithm),
            &claims,
            &EncodingKey::from_secret(secret),
        )
        .unwrap();
        format!("Bearer {token}")
    };

    let key = TEST_JWT_SECRET.as_bytes();
    for authorization in [
        "Basic dXNlcjpwYXNz".to_string(),
        "Bearer malformed".to_string(),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": now, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": "not-a-uuid", "exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "jti": "inválido", "sid": sid}),
        ),
        signed(
            Algorithm::HS384,
            key,
            json!({"sub": id, "exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            b"another-test-signing-key-32-bytes",
            json!({"sub": id, "exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "jti": jti, "sid": "inválido"}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "jti": jti, "sid": uuid::Uuid::new_v4().to_string()}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": uuid::Uuid::new_v4().to_string(), "exp": future, "jti": jti, "sid": sid}),
        ),
    ] {
        let response =
            request_with_authorization(&app, "GET", "/lists", "", Some(&authorization)).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
    }
}

#[tokio::test]
async fn signin_token_can_create_a_list_and_a_task() {
    let app = test_app().await;
    let authorization = register_bearer(&app, "maria@example.com").await;

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Escola"}"#,
        Some(&authorization),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;
    let task = json!({"list_id": list["id"], "name": "Estudar"}).to_string();

    let response =
        request_with_authorization(&app, "POST", "/tasks", &task, Some(&authorization)).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    assert_eq!(json_body(response).await["list_id"], list["id"]);
}

#[tokio::test]
async fn openapi_requires_bearer_only_on_protected_operations() {
    let app = test_app().await;
    let response = request_with_authorization(&app, "GET", "/openapi.json", "", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let document = json_body(response).await;
    let scheme = &document["components"]["securitySchemes"]["bearer_auth"];
    assert_eq!(scheme["type"], "http");
    assert_eq!(scheme["scheme"], "bearer");

    for (method, path) in PROTECTED {
        let operation = &document["paths"][path][method.to_ascii_lowercase()];
        assert_eq!(operation["security"], json!([{"bearer_auth": []}]));
        assert_eq!(
            operation["responses"]["401"]["content"]["application/json"]["schema"]["$ref"],
            "#/components/schemas/ErrorResponse"
        );
    }

    for path in ["/signup", "/signin"] {
        let operation = &document["paths"][path]["post"];
        assert!(operation.is_object());
        assert!(operation.get("security").is_none());
    }
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>all_protected_operations_require_a_token</code>, <code>rejects_invalid_expired_and_untrusted_tokens</code>, <code>signin_token_can_create_a_list_and_a_task</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="O mesmo recurso visto por duas contas">{`Lia cria uma lista e guarda seu ID
Lia consulta o ID com seu token → 200
Rui consulta o mesmo ID com seu token → 404
`}</CodeExample>
            <p>O segundo token é válido. O teste mostra a diferença entre identificar a conta e autorizar o acesso àquele recurso.</p>
            <CodeExample language="text" title="Antes e depois de reconhecer a sessão">{`Sem token, token vencido ou recusado → 401
Token válido de Rui para a lista de Lia → 404
`}</CodeExample>
            <p>O primeiro grupo para na autenticação. No segundo, a rota reconhece Rui e aplica a regra de propriedade.</p>
            <Glossary terms={["user_authorization", "http_tests", "jwt", "tests"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Uma renovação deve emitir um novo par e consumir a credencial anterior. O logout remove a sessão e invalida os tokens ligados a ela. Exercite as duas regras em requisições reais ao router.</p>
            <Subchapter title={<code>src/app/tests/refresh.rs</code>}>
              <p>Use o token de renovação no fluxo completo e compare os resultados do token substituído e do token novo.</p>
              <Code language="rust" path="src/app/tests/refresh.rs" checkpoint>{`use std::{
    sync::Arc,
    time::{SystemTime, UNIX_EPOCH},
};

use axum::http::{StatusCode, header::CACHE_CONTROL};
use serde_json::json;
use sha2::{Digest, Sha256};

use tokio::sync::Barrier;

use crate::{
    app::{
        router::build_app,
        tests::support::{
            json_body, register_session, renew, request_with_authorization, test_app,
        },
    },
    config::http::{HttpConfig, TEST_JWT_SECRET},
    features::user::infra::jwt::JwtIssuer,
    infra::database::sqlite::open_database,
};

#[tokio::test]
async fn renews_after_access_token_expires_and_rotates_the_refresh_token() {
    let app = test_app().await;
    let tokens = register_session(&app, "alice@example.test").await;
    let access_token = tokens["access_token"].as_str().unwrap();
    let refresh_token = tokens["refresh_token"].as_str().unwrap();

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Escola"}"#,
        Some(&format!("Bearer {access_token}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;

    let jwt = JwtIssuer::new(TEST_JWT_SECRET.as_bytes());
    let issued = jwt.verify(access_token).unwrap();
    let expired = jwt
        .issue(issued.user_id, issued.session_id, issued.expires_at - 901)
        .unwrap();
    let response = request_with_authorization(
        &app,
        "GET",
        "/lists",
        "",
        Some(&format!("Bearer {expired}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    let response = renew(&app, refresh_token).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()[CACHE_CONTROL], "no-store");
    let new_tokens = json_body(response).await;
    let new_access = new_tokens["access_token"].as_str().unwrap();
    let new_refresh = new_tokens["refresh_token"].as_str().unwrap();
    assert_ne!(new_access, access_token);
    assert_ne!(new_refresh, refresh_token);
    assert_eq!(
        jwt.verify(new_access).unwrap().session_id,
        issued.session_id
    );
    assert_eq!(
        renew(&app, refresh_token).await.status(),
        StatusCode::UNAUTHORIZED
    );

    let response = request_with_authorization(
        &app,
        "GET",
        "/lists",
        "",
        Some(&format!("Bearer {new_access}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await["items"], json!([list]));
    assert_eq!(renew(&app, new_refresh).await.status(), StatusCode::OK);
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn concurrent_refresh_requests_can_consume_the_token_only_once() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("refresh.db");
    let pool = open_database(path.to_str().unwrap()).await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    let tokens = register_session(&app, "alice@example.test").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();

    let barrier = Arc::new(Barrier::new(2));
    let request = || {
        let app = app.clone();
        let refresh = refresh.to_owned();
        let barrier = barrier.clone();

        tokio::spawn(async move {
            barrier.wait().await;
            renew(&app, &refresh).await
        })
    };
    let (first, second) = tokio::join!(request(), request());
    let (first, second) = (first.unwrap(), second.unwrap());
    let (success, rejected) = if first.status() == StatusCode::OK {
        (first, second)
    } else {
        (second, first)
    };
    assert_eq!(success.status(), StatusCode::OK);
    assert_eq!(rejected.status(), StatusCode::UNAUTHORIZED);

    let new_tokens = json_body(success).await;
    assert_eq!(
        renew(&app, new_tokens["refresh_token"].as_str().unwrap())
            .await
            .status(),
        StatusCode::OK
    );
    drop(app);
    pool.close().await;
}

#[tokio::test]
async fn persists_only_the_hash_and_keeps_the_original_session_deadline() {
    let pool = open_database(":memory:").await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    let tokens = register_session(&app, "alice@example.test").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();

    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    {
        let stored_hash: String = sqlx::query_scalar("SELECT token_hash FROM refresh_sessions")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(
            stored_hash,
            format!("{:x}", Sha256::digest(refresh.as_bytes()))
        );
        assert_ne!(stored_hash, refresh);
    }
    let deadline = now + 60;
    sqlx::query("UPDATE refresh_sessions SET expires_at = ?1")
        .bind(deadline as i64)
        .execute(&pool)
        .await
        .unwrap();

    let response = renew(&app, refresh).await;
    assert_eq!(response.status(), StatusCode::OK);
    let rotated = json_body(response).await;
    let access = rotated["access_token"].as_str().unwrap();
    let refresh = rotated["refresh_token"].as_str().unwrap();
    let token = JwtIssuer::new(TEST_JWT_SECRET.as_bytes())
        .verify(access)
        .unwrap();
    assert_eq!(token.expires_at, deadline);
    assert_eq!(rotated["expires_in"], rotated["refresh_expires_in"]);
    {
        let (expires_at, stored_hash): (i64, String) =
            sqlx::query_as("SELECT expires_at, token_hash FROM refresh_sessions")
                .fetch_one(&pool)
                .await
                .unwrap();
        assert_eq!(expires_at, deadline as i64);
        assert_eq!(
            stored_hash,
            format!("{:x}", Sha256::digest(refresh.as_bytes()))
        );
    }

    sqlx::query("UPDATE refresh_sessions SET expires_at = 0")
        .execute(&pool)
        .await
        .unwrap();
    assert_eq!(
        renew(&app, refresh).await.status(),
        StatusCode::UNAUTHORIZED
    );
    let response =
        request_with_authorization(&app, "GET", "/lists", "", Some(&format!("Bearer {access}")))
            .await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rolls_back_refresh_rotation_when_the_persisted_session_id_is_invalid() {
    let pool = open_database(":memory:").await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    let tokens = register_session(&app, "alice@example.test").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();
    let access = tokens["access_token"].as_str().unwrap();
    let original_session_id = JwtIssuer::new(TEST_JWT_SECRET.as_bytes())
        .verify(access)
        .unwrap()
        .session_id
        .to_string();
    let invalid_session_id = "sessao-invalida";
    let update_id = "UPDATE refresh_sessions SET id = ?1 WHERE id = ?2";

    sqlx::query(update_id)
        .bind(invalid_session_id)
        .bind(original_session_id.as_str())
        .execute(&pool)
        .await
        .unwrap();

    assert_eq!(
        renew(&app, refresh).await.status(),
        StatusCode::INTERNAL_SERVER_ERROR
    );

    let stored_hash: String =
        sqlx::query_scalar("SELECT token_hash FROM refresh_sessions WHERE id = ?1")
            .bind(invalid_session_id)
            .fetch_one(&pool)
            .await
            .unwrap();
    assert_eq!(
        stored_hash,
        format!("{:x}", Sha256::digest(refresh.as_bytes()))
    );

    sqlx::query(update_id)
        .bind(original_session_id.as_str())
        .bind(invalid_session_id)
        .execute(&pool)
        .await
        .unwrap();

    assert_eq!(renew(&app, refresh).await.status(), StatusCode::OK);
}

#[tokio::test]
async fn rejects_invalid_refresh_credentials_and_keeps_tokens_in_their_own_roles() {
    let app = test_app().await;
    let tokens = register_session(&app, "alice@example.test").await;
    let access = tokens["access_token"].as_str().unwrap();
    let refresh = tokens["refresh_token"].as_str().unwrap();
    let unknown = "0".repeat(64);

    for value in [access, "", "malformado", &unknown] {
        let response = renew(&app, value).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(json_body(response).await["code"], "unauthorized");
    }
    let response = request_with_authorization(
        &app,
        "GET",
        "/lists",
        "",
        Some(&format!("Bearer {refresh}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn openapi_documents_refresh_without_an_access_token_requirement() {
    let app = test_app().await;
    let response = request_with_authorization(&app, "GET", "/openapi.json", "", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let document = json_body(response).await;
    let operation = &document["paths"]["/refresh"]["post"];
    assert_eq!(operation["operationId"], "refresh");
    assert!(operation.get("security").is_none());
    assert_eq!(
        operation["requestBody"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/RefreshRequest"
    );
    for (status, schema) in [("200", "TokenResponse"), ("401", "ErrorResponse")] {
        assert_eq!(
            operation["responses"][status]["content"]["application/json"]["schema"]["$ref"],
            format!("#/components/schemas/{schema}")
        );
    }

    let schemas = &document["components"]["schemas"];
    assert_eq!(
        schemas["RefreshRequest"]["properties"]["refresh_token"]["writeOnly"],
        true
    );
    assert!(
        schemas["TokenResponse"]["properties"]
            .get("refresh_token")
            .is_some()
    );
}
`}</Code>
              <p>Compare o par original com o renovado. Os testes checam que o prazo total continua fixo e que duas renovações simultâneas com o mesmo refresh produzem só um sucesso.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/signout.rs</code>}>
              <p>Encerre uma sessão e reutilize a credencial anterior para provar que o encerramento é observado pelas rotas protegidas.</p>
              <Code language="rust" path="src/app/tests/signout.rs" checkpoint>{`use std::time::{SystemTime, UNIX_EPOCH};

use axum::http::{StatusCode, header::WWW_AUTHENTICATE};
use jsonwebtoken::{Algorithm, EncodingKey, Header, encode};
use serde_json::json;
use uuid::Uuid;

use crate::{
    app::{
        router::build_app,
        tests::support::{
            json_body, register_session, renew, request_with_authorization, signin_session,
            test_app,
        },
    },
    config::http::{HttpConfig, TEST_JWT_SECRET},
    infra::database::sqlite::open_database,
    shared::test_support::TEST_USER_ID,
};

#[tokio::test]
async fn signout_revokes_the_session_even_after_reopening_the_database() {
    let directory = tempfile::tempdir().unwrap();
    let database = directory.path().join("signout.db");
    let path = database.to_str().unwrap();
    let app = build_app(open_database(path).await.unwrap(), HttpConfig::default());
    let email = "alice@example.test";
    let first = register_session(&app, email).await;
    let other_login = signin_session(&app, email).await;
    drop(app);

    let app = build_app(open_database(path).await.unwrap(), HttpConfig::default());
    let response = renew(&app, first["refresh_token"].as_str().unwrap()).await;
    assert_eq!(response.status(), StatusCode::OK);
    let rotated = json_body(response).await;
    let first_access = format!("Bearer {}", first["access_token"].as_str().unwrap());
    let rotated_access = format!("Bearer {}", rotated["access_token"].as_str().unwrap());

    let response =
        request_with_authorization(&app, "POST", "/signout", "", Some(&first_access)).await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    drop(app);

    let app = build_app(open_database(path).await.unwrap(), HttpConfig::default());
    for token in [&first_access, &rotated_access] {
        let response = request_with_authorization(&app, "GET", "/lists", "", Some(token)).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(response.headers()[WWW_AUTHENTICATE], "Bearer");
    }
    let response = renew(&app, rotated["refresh_token"].as_str().unwrap()).await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    let other_access = format!("Bearer {}", other_login["access_token"].as_str().unwrap());
    let response = request_with_authorization(&app, "GET", "/lists", "", Some(&other_access)).await;
    assert_eq!(response.status(), StatusCode::OK);
    let response = renew(&app, other_login["refresh_token"].as_str().unwrap()).await;
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn signed_token_without_a_session_id_is_rejected() {
    let app = test_app().await;
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let claims = json!({
        "sub": TEST_USER_ID,
        "exp": now + 900,
        "jti": Uuid::new_v4().to_string(),
    });
    let token = encode(
        &Header::new(Algorithm::HS256),
        &claims,
        &EncodingKey::from_secret(TEST_JWT_SECRET.as_bytes()),
    )
    .unwrap();
    let bearer = format!("Bearer {token}");

    for (method, path) in [("GET", "/lists"), ("POST", "/signout")] {
        let response = request_with_authorization(&app, method, path, "", Some(&bearer)).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(response.headers()[WWW_AUTHENTICATE], "Bearer");
    }
}
`}</Code>
              <p>Revogue uma sessão e reabra o banco para conferir que a revogação persiste. O teste também rejeita um JWT sem sid, mesmo quando ele foi assinado.</p>
            </Subchapter>
            <CodeExample language="text" title="Comprove a revogação com uma nova chamada">{`Login → chamada protegida funciona → logout → repetir chamada com o access token anterior → 401
`}</CodeExample>
            <p>O token antigo pode continuar bem-formado. O teste confirma que a consulta da sessão ativa impede seu uso após o encerramento.</p>
            <Glossary terms={["refresh_token", "jwt", "sql_transaction", "http_tests"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Use o servidor em execução. Cadastre Rui e copie o token dele depois do login. Use o UUID da lista de Lia nas duas chamadas para comparar as respostas mantendo o mesmo recurso.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/signup name=Rui email=rui@example.test password=senha-do-rui
`}</Code>
            <p>Espere 201 para a nova conta.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/signin email=rui@example.test password=senha-do-rui
`}</Code>
            <p>Copie o access token de Rui. Guarde o de Lia separadamente.</p>
            <Code language="bash">{`xh GET http://127.0.0.1:8000/lists/COLE_O_ID_DA_LISTA "Authorization:Bearer COLE_O_TOKEN_DE_LIA"
`}</Code>
            <p>Com o token de Lia, deve vir 200.</p>
            <Code language="bash">{`xh GET http://127.0.0.1:8000/lists/COLE_O_ID_DA_LISTA "Authorization:Bearer COLE_O_TOKEN_DE_RUI"
`}</Code>
            <p>Para o mesmo UUID e o token de Rui, deve vir 404.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/refresh refresh_token=COLE_O_REFRESH_TOKEN_DE_LIA
`}</Code>
            <p>Na primeira tentativa, 200 com um novo par. Repita com o token antigo e espere 401. Use o novo access token no próximo comando.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/signout "Authorization:Bearer COLE_O_NOVO_TOKEN_DE_LIA"
`}</Code>
            <p>Espere 204. Se tentar listar com esse mesmo Bearer, a API passa a devolver 401. O acesso de Rui continua válido.</p>
            <Glossary terms={["xh", "user_authorization", "refresh_token"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 211 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/app/tests/
├── authentication.rs
├── mod.rs
├── ownership.rs
├── refresh.rs
└── signout.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
