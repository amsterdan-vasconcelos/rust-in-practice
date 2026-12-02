# 09 — HTTP de listas e adaptadores compartilhados

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Separar DTO, comando e entidade
- Compor rotas e compartilhar estado com Arc
- Padronizar extração, erros e respostas paginadas

## Construção e decisões

Os adaptadores compartilhados definem o formato de erro e leem o JSON, a query de paginação e o parâmetro de rota. Depois de testá-los, monte as rotas de listas e conecte o router ao servidor.

## 1. Adicione as dependências HTTP

Agora precisamos do Axum, de Tokio para o servidor e de Serde para JSON. Tower e serde_json ficam nas dependências dos testes de rota.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8.9"
serde = { version = "1", features = ["derive"] }
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "derive"] }
thiserror = "2"
tokio = { version = "1", features = ["macros", "rt-multi-thread", "net"] }
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
serde_json = "1"
tower = { version = "0.5", features = ["util"] }
```

A feature `derive` do Serde habilita `Serialize` e `Deserialize` via `#[derive(...)]`. Tokio passa para `[dependencies]`: `macros` habilita `#[tokio::main]`, `rt-multi-thread` fornece o runtime padrão desse atributo e `net` habilita `TcpListener`. Nos testes, `util` do Tower habilita `ServiceExt::oneshot` para enviar uma requisição ao router em memória.

`default-features = false` desliga os recursos opcionais padrão do SQLx. `runtime-tokio` integra o driver ao runtime assíncrono, `sqlite` habilita o banco local e `derive` disponibiliza `#[derive(sqlx::FromRow)]` para mapear os resultados das consultas.

## 2. Declare os módulos HTTP compartilhados

Comece pela infraestrutura HTTP global. Os adaptadores de erro, corpo JSON, paginação e parâmetros de URL serão usados pelas duas features.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/infra/http
```

`mkdir -p` prepara `src/infra/http` e cria as pastas pais que estiverem faltando.

Registre `http` em `src/infra/mod.rs` e declare seus quatro módulos.

### `src/infra/mod.rs`

<!-- file: src/infra/mod.rs -->
```rust
pub mod database;
pub mod http;
```

A infraestrutura compartilhada mantém `database` e acrescenta `http` para que os handlers possam importar os adaptadores.

### `src/infra/http/mod.rs`

```rust
pub mod error;
pub mod json;
pub mod pagination;
pub mod path;
```

Este módulo expõe o formato de erro e os extratores de corpo JSON, paginação e parâmetros de caminho para listas e tarefas.

## 3. Padronize os erros HTTP

As rotas vão devolver erros no mesmo formato. Prepare esse tipo antes dos extratores que retornam essas falhas.

### `src/infra/http/error.rs`

<!-- file: src/infra/http/error.rs -->
```rust
use axum::{
    Json,
    extract::rejection::JsonRejection,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::Serialize;

#[derive(Debug)]
pub enum ApiError {
    BadRequest(String),
    NotFound(String),
    MethodNotAllowed,
    InvalidJson { status: StatusCode, message: String },
    ServiceUnavailable,
    Internal,
}

#[derive(Serialize)]
pub struct ErrorResponse {
    code: &'static str,
    message: String,
}

impl From<JsonRejection> for ApiError {
    fn from(error: JsonRejection) -> Self {
        Self::InvalidJson {
            status: error.status(),
            message: error.body_text(),
        }
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let code = match &self {
            Self::BadRequest(_) => "invalid_request",
            Self::InvalidJson { .. } => "invalid_json",
            Self::NotFound(_) => "not_found",
            Self::MethodNotAllowed => "method_not_allowed",
            Self::ServiceUnavailable => "service_unavailable",
            Self::Internal => "internal_error",
        };
        let (status, message) = match self {
            Self::BadRequest(message) => (StatusCode::BAD_REQUEST, message),
            Self::NotFound(message) => (StatusCode::NOT_FOUND, message),
            Self::MethodNotAllowed => (
                StatusCode::METHOD_NOT_ALLOWED,
                "método não permitido".to_string(),
            ),

            Self::InvalidJson { status, message } => (status, message),

            Self::ServiceUnavailable => (
                StatusCode::SERVICE_UNAVAILABLE,
                "serviço temporariamente indisponível".to_string(),
            ),

            Self::Internal => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "erro interno do servidor".to_string(),
            ),
        };

        (status, Json(ErrorResponse { code, message })).into_response()
    }
}
```

Comece distinguindo os dois tipos deste arquivo. `ApiError` é o erro que o código Rust devolve. `ErrorResponse` é o DTO de saída, uma estrutura que descreve os campos `code` e `message` do JSON enviado ao cliente.

1. **Defina o código e a mensagem.** O primeiro `match` usa `&self` para ler a variante e escolher um código estável, como `invalid_request`. O segundo consome `self` para obter o status HTTP e aproveitar a `String` da mensagem quando ela já vem na variante. Por exemplo, `BadRequest("nome obrigatório".to_string())` produz status 400 e corpo `{"code":"invalid_request","message":"nome obrigatório"}`.
2. **Converta a rejeição do Axum.** `From<JsonRejection>` guarda o status e o texto da rejeição em `InvalidJson`. Um JSON malformado pode resultar em 400 e um corpo JSON válido sem um campo obrigatório, em 422. Os dois saem com `code: "invalid_json"`, cada um com o status da rejeição original.
3. **Monte a resposta HTTP.** `#[derive(Serialize)]` permite ao Serde serializar `ErrorResponse`. A tupla `(status, Json(...))` aplica o status ao corpo JSON. O teste confere as quatro partes do contrato, que são o status, o cabeçalho `Content-Type`, o código e a mensagem.

## 4. Adapte o corpo JSON

Com o formato de erro definido, prepare o extrator que lê JSON e entrega um comando ao handler.

### `src/infra/http/json.rs`

<!-- file: src/infra/http/json.rs -->
```rust
use axum::{
    Json,
    extract::{FromRequest, Request},
};
use serde::de::DeserializeOwned;

use crate::infra::http::error::ApiError;

pub struct ApiJson<T: IntoCommand>(pub T::Command);

pub trait IntoCommand {
    type Command;

    fn into_command(self) -> Result<Self::Command, ApiError>;
}

impl<S, T> FromRequest<S> for ApiJson<T>
where
    S: Send + Sync,
    T: DeserializeOwned + IntoCommand,
{
    type Rejection = ApiError;

    async fn from_request(request: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(request, state).await?;
        Ok(Self(value.into_command()?))
    }
}
```

`ApiJson<T>` recebe o tipo do DTO de entrada em `T`. O valor guardado no campo da struct de tupla é `T::Command`, o tipo que o DTO declara como resultado da conversão em `IntoCommand`.

1. **Leia o corpo como DTO.** Ao encontrar `ApiJson` como argumento de um handler, o Axum chama `FromRequest`. `Json::<T>::from_request` lê o corpo e o desserializa. A restrição `DeserializeOwned` permite construir um `T` que não toma emprestados dados do corpo original. O padrão `let Json(value) = ...` tira o DTO do wrapper `Json`. Como esse extrator consome o corpo, coloque-o por último na assinatura do handler.
2. **Valide e transforme.** Com o DTO em mãos, `value.into_command()` aplica as regras de conversão. No teste, `ExampleRequest` recebe `{"name":" Exemplo "}` e devolve a `String` `"Exemplo"`. Um nome só com espaços já é JSON válido, mas falha nessa segunda etapa com `ApiError::BadRequest`. Nas rotas de listas, esse passo entregará um `ListName` validado.
3. **Propague a falha da etapa certa.** O primeiro `?` usa o `From<JsonRejection>` do arquivo anterior. O segundo `?` propaga o `ApiError` que `into_command` já devolve. Se as duas etapas derem certo, `Self(...)` guarda o valor convertido em `ApiJson`.

[Extração do corpo com Json no Axum](https://docs.rs/axum/0.8.9/axum/struct.Json.html)

## 5. Adapte os parâmetros da URL

Depois do corpo JSON, adapte os parâmetros que chegam na URL. A query configura a paginação e o caminho identifica o recurso.

### `src/infra/http/pagination.rs`

<!-- file: src/infra/http/pagination.rs -->
```rust
use axum::extract::{FromRequestParts, Query};
use axum::http::request::Parts;
use serde::{Deserialize, Serialize};

use crate::{
    infra::http::error::ApiError,
    shared::pagination::{Page, Pagination},
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PaginationQuery {
    #[serde(default = "default_limit")]
    limit: u32,
    #[serde(default)]
    offset: u32,
}

fn default_limit() -> u32 {
    Pagination::DEFAULT_LIMIT
}

pub struct ApiPagination(pub Pagination);

impl<S: Send + Sync> FromRequestParts<S> for ApiPagination {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let Query(query) = Query::<PaginationQuery>::from_request_parts(parts, state)
            .await
            .map_err(|error| ApiError::BadRequest(error.body_text()))?;
        let pagination = Pagination::new(query.limit, query.offset)
            .map_err(|error| ApiError::BadRequest(error.to_string()))?;
        Ok(Self(pagination))
    }
}

#[derive(Serialize)]
pub struct PageResponse<T> {
    items: Vec<T>,
    pagination: PaginationResponse,
}

#[derive(Serialize)]
struct PaginationResponse {
    limit: u32,
    offset: u32,
    has_more: bool,
}

impl<T> PageResponse<T> {
    pub fn from_page<U>(page: Page<U>) -> Self
    where
        T: From<U>,
    {
        Self {
            items: page.items.into_iter().map(T::from).collect(),
            pagination: PaginationResponse {
                limit: page.pagination.limit(),
                offset: page.pagination.offset(),
                has_more: page.has_more,
            },
        }
    }
}
```

Este arquivo tem um DTO de entrada, `PaginationQuery`, e dois DTOs de saída, `PageResponse<T>` e `PaginationResponse`. A aplicação já tem `Pagination` e `Page<U>`, que são os tipos usados entre essas duas pontas.

1. **Leia a query string.** `Query::<PaginationQuery>` interpreta uma URL como `/lists?limit=2&offset=3`. O Serde usa `default_limit()` (50) e `u32::default()` (0) para parâmetros ausentes. `deny_unknown_fields` rejeita nomes desconhecidos, como `limt`. Um valor como `limit=abc` também falha ao ser interpretado como `u32`.
2. **Valide as regras da aplicação.** `Pagination::new(query.limit, query.offset)` recebe os números que o Serde já leu. Por exemplo, `limit=0` cabe em `u32`, mas falha aqui, pois o limite aceito é de 1 a 100. As duas etapas transformam suas falhas em `ApiError::BadRequest`. O extrator implementa `FromRequestParts` porque a query vem da URL e pode ser lida sem consumir o corpo.
3. **Converta os itens e copie os metadados.** `from_page<U>` recebe `Page<U>`. A restrição `T: From<U>` permite aplicar `T::from` a cada item. Na listagem, isso transforma cada `List` em `ListResponse`. A resposta leva os itens, o limite, o deslocamento e `has_more`, já calculado na aplicação. Ao retornar `Json(PageResponse::from_page(page))`, o handler entrega esses DTOs ao Axum para serialização.

[Atributos de campo do Serde](https://serde.rs/field-attrs.html)

### `src/infra/http/path.rs`

<!-- file: src/infra/http/path.rs -->
```rust
use std::str::FromStr;

use axum::{
    extract::{FromRequestParts, Path},
    http::request::Parts,
};

use crate::infra::http::error::ApiError;

/// Extrai e converte um único parâmetro de caminho.
pub struct ApiPath<T>(pub T);

impl<S, T> FromRequestParts<S> for ApiPath<T>
where
    S: Send + Sync,
    T: FromStr + Send,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let Path(value) = Path::<String>::from_request_parts(parts, state)
            .await
            .map_err(|error| ApiError::BadRequest(error.body_text()))?;
        let value = value
            .parse()
            .map_err(|_| ApiError::BadRequest("parâmetro de caminho inválido".to_string()))?;
        Ok(Self(value))
    }
}
```

`ApiPath<T>` extrai um parâmetro da rota e o transforma no tipo que o handler pediu. Para `/items/42`, por exemplo, `42` é o segmento capturado pela rota. Em uma rota de listas real, o handler pede `ApiPath<ListId>` e espera um UUID.

1. **Extraia o segmento como texto.** `Path::<String>` localiza o parâmetro da rota e o decodifica. O padrão `let Path(value) = ...` entrega uma `String`. Se o Axum rejeitar o segmento, por exemplo com o segmento inválido `%FF`, o primeiro `map_err` transforma a rejeição em `ApiError::BadRequest`.
2. **Converta para o tipo do handler.** `T: FromStr` permite chamar `value.parse()`. O Rust infere `T` porque `Self(value)` precisa de um valor desse tipo. Na rota de teste, `ApiPath<u32>` transforma `"42"` em `42`. A entrada `"invalid"` chega como texto, falha no `parse()` e também recebe status 400. Um `ApiPath<ListId>` usará a implementação de `FromStr` do ID de lista.
3. **Entregue o valor tipado.** Se as duas etapas derem certo, o handler recebe `ApiPath(id)` e pode passar o ID ao caso de uso. O teste envia requisições ao router em memória e verifica o valor serializado no caso válido e o corpo de erro JSON nos outros casos.

## 6. Declare os testes dos adaptadores

Com os adaptadores implementados, declare a suíte que vai exercitá-los antes de montar as rotas de listas.

```bash
mkdir -p src/infra/http/tests
```

A pasta reúne testes para o formato de erro e para os extratores.

### `src/infra/http/mod.rs`

<!-- file: src/infra/http/mod.rs -->
```rust
pub mod error;
pub mod json;
pub mod pagination;
pub mod path;

#[cfg(test)]
mod tests;
```

Acrescente o módulo de testes no fim da versão completa. `#[cfg(test)]` o carrega ao executar os testes.

### `src/infra/http/tests/mod.rs`

<!-- file: src/infra/http/tests/mod.rs -->
```rust
mod error;
mod json;
mod path;
```

Declare os cenários do erro HTTP, do JSON e do parâmetro de rota. A paginação também será exercitada pelo router nas próximas etapas.

## 7. Teste o formato dos erros

Com a suíte declarada, confira o formato que os clientes recebem quando ocorre um erro.

### `src/infra/http/tests/error.rs`

<!-- file: src/infra/http/tests/error.rs -->
```rust
use crate::infra::http::error::ApiError;
use axum::{body::to_bytes, http::StatusCode, response::IntoResponse};
use serde_json::json;

#[tokio::test]
async fn errors_use_expected_status_code_message_and_json_content_type() {
    for (error, expected_status, expected_code, expected_message) in [
        (
            ApiError::BadRequest("entrada inválida".to_string()),
            StatusCode::BAD_REQUEST,
            "invalid_request",
            "entrada inválida",
        ),
        (
            ApiError::NotFound("item não encontrado".to_string()),
            StatusCode::NOT_FOUND,
            "not_found",
            "item não encontrado",
        ),
        (
            ApiError::MethodNotAllowed,
            StatusCode::METHOD_NOT_ALLOWED,
            "method_not_allowed",
            "método não permitido",
        ),
        (
            ApiError::InvalidJson {
                status: StatusCode::UNSUPPORTED_MEDIA_TYPE,
                message: "JSON esperado".to_string(),
            },
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
            "invalid_json",
            "JSON esperado",
        ),
        (
            ApiError::ServiceUnavailable,
            StatusCode::SERVICE_UNAVAILABLE,
            "service_unavailable",
            "serviço temporariamente indisponível",
        ),
        (
            ApiError::Internal,
            StatusCode::INTERNAL_SERVER_ERROR,
            "internal_error",
            "erro interno do servidor",
        ),
    ] {
        let response = error.into_response();
        assert_eq!(response.status(), expected_status, "{expected_code}");
        assert_eq!(response.headers()["content-type"], "application/json");
        let bytes = to_bytes(response.into_body(), 4096).await.unwrap();
        let body: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(
            body,
            json!({"code": expected_code, "message": expected_message})
        );
    }
}
```

O teste percorre as variantes de `ApiError`, chama `into_response()` e confere status, corpo JSON e `Content-Type`.

## 8. Teste o extrator de JSON

Depois de conferir o envelope de erro, use um DTO de exemplo para testar a leitura e a conversão do corpo JSON.

### `src/infra/http/tests/json.rs`

<!-- file: src/infra/http/tests/json.rs -->
```rust
use crate::infra::http::{
    error::ApiError,
    json::{ApiJson, IntoCommand},
};
use axum::{
    body::Body,
    extract::{FromRequest, Request},
    http::StatusCode,
};
use serde::Deserialize;

#[derive(Deserialize)]
struct ExampleRequest {
    name: String,
}

impl IntoCommand for ExampleRequest {
    type Command = String;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        let name = self.name.trim();
        if name.is_empty() {
            return Err(ApiError::BadRequest("nome obrigatório".to_string()));
        }
        Ok(name.to_string())
    }
}

async fn extract(body: &str, content_type: &str) -> Result<ApiJson<ExampleRequest>, ApiError> {
    let request = Request::builder()
        .header("content-type", content_type)
        .body(Body::from(body.to_owned()))
        .unwrap();
    ApiJson::<ExampleRequest>::from_request(request, &()).await
}

#[tokio::test]
async fn returns_converted_command_from_valid_json() {
    let ApiJson(name) = extract(r#"{"name":"  Exemplo  "}"#, "application/json")
        .await
        .unwrap();
    assert_eq!(name, "Exemplo");
}

#[tokio::test]
async fn preserves_command_validation_error() {
    let result = extract(r#"{"name":"   "}"#, "application/json").await;
    assert!(matches!(result, Err(ApiError::BadRequest(message)) if message == "nome obrigatório"));
}

#[tokio::test]
async fn preserves_json_rejection_statuses() {
    for (body, content_type, expected_status) in [
        (r#"{"name":"#, "application/json", StatusCode::BAD_REQUEST),
        ("{}", "application/json", StatusCode::UNPROCESSABLE_ENTITY),
        (
            r#"{"name":"Exemplo"}"#,
            "text/plain",
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
        ),
    ] {
        let result = extract(body, content_type).await;
        assert!(
            matches!(result, Err(ApiError::InvalidJson { status, .. }) if status == expected_status),
            "status incorreto para {content_type}: {body}"
        );
    }
}
```

O DTO e a função `extract` são a preparação dos cenários. Os testes verificam conversão válida, erro de validação e os status que vêm das rejeições nativas do Axum.

## 9. Teste o extrator de rota

Por fim, exercite um parâmetro de rota válido, um valor que não vira número e um segmento que não pode ser decodificado.

### `src/infra/http/tests/path.rs`

<!-- file: src/infra/http/tests/path.rs -->
```rust
use crate::infra::http::path::ApiPath;
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
    routing::get,
};
use serde_json::json;
use tower::ServiceExt;

async fn show_id(ApiPath(id): ApiPath<u32>) -> Json<u32> {
    Json(id)
}

async fn response_for(id: &str) -> Response {
    Router::new()
        .route("/items/{id}", get(show_id))
        .oneshot(
            Request::builder()
                .uri(format!("/items/{id}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap()
}

#[tokio::test]
async fn converts_route_parameter_to_requested_type() {
    let response = response_for("42").await;
    assert_eq!(response.status(), StatusCode::OK);
    let bytes = to_bytes(response.into_body(), 1024).await.unwrap();
    assert_eq!(serde_json::from_slice::<u32>(&bytes).unwrap(), 42);
}

#[tokio::test]
async fn invalid_value_or_encoding_returns_json_bad_request() {
    for id in ["invalid", "%FF"] {
        let response = response_for(id).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST, "{id}");
        assert_eq!(response.headers()["content-type"], "application/json");
        let bytes = to_bytes(response.into_body(), 4096).await.unwrap();
        let error: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(error["code"], json!("invalid_request"));
        assert!(
            error["message"]
                .as_str()
                .is_some_and(|value| !value.is_empty())
        );
    }
}
```

O router de teste tem uma rota que pede `ApiPath<u32>`. O `oneshot` simula a requisição. Os asserts comparam o JSON de sucesso ou o status e o envelope de erro.

### Rode os testes desta etapa

Na raiz de `lists-and-tasks`, execute o comando.

```bash
cargo test infra::http::tests
```

O filtro seleciona os testes deste módulo. Espere **6 testes aprovados**.

## 10. Prepare o estado compartilhado

Com a infraestrutura HTTP pronta, prepare o estado que os handlers vão receber. Nesta etapa ele carrega os serviços de listas.

Adicione `app_state` aos módulos de `main.rs`. A inicialização do servidor entra depois da montagem das rotas.

### `src/main.rs`

```rust
mod app_state;
mod features;
mod infra;
mod shared;

fn main() {}
```

Registre `app_state` na raiz para tornar `AppState` acessível aos handlers. O corpo de `main` ainda fica vazio nesta etapa.

### `src/app_state.rs`

<!-- file: src/app_state.rs -->
```rust
use crate::features::list::infra::services::ListServices;
use sqlx::SqlitePool;
use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub lists: Arc<ListServices>,
}

impl AppState {
    pub fn new(database: SqlitePool) -> Self {
        Self {
            lists: Arc::new(ListServices::new(database)),
        }
    }
}
```

AppState é o estado que o router compartilha com os handlers. Os casos de uso operam por meio dos serviços guardados nele.

O Axum pode clonar o estado ao entregar `State<AppState>` a um handler. `#[derive(Clone)]` permite chamar `state.clone()`. O `Arc` mantém os serviços compartilhados entre os clones.

## 11. Declare os módulos HTTP de listas

Com o estado disponível, organize os arquivos HTTP da feature. Eles vão usar os adaptadores globais já implementados.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/list/infra/http
```

`mkdir -p` prepara `src/features/list/infra/http` e cria as pastas pais que estiverem faltando.

Registre `http` na infraestrutura da feature e declare os módulos dos handlers, das respostas e das rotas.

### `src/features/list/infra/mod.rs`

<!-- file: src/features/list/infra/mod.rs -->
```rust
pub mod http;
pub mod repositories;
pub mod services;
```

A feature expõe sua borda `http` ao lado do repositório e dos serviços já montados.

### `src/features/list/infra/http/mod.rs`

<!-- file: src/features/list/infra/http/mod.rs -->
```rust
mod error;

pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod list_response;
pub mod routes;
pub mod update_list;
```

O arquivo `error` fica privado porque só faz conversões para os handlers. Os demais módulos disponibilizam as operações, a resposta e o router da feature.

## 12. Defina as respostas e implemente as rotas de leitura

Comece pelo DTO que define como a lista aparece no JSON. Depois use esse DTO nos handlers de busca por ID e listagem paginada.

### `src/features/list/infra/http/list_response.rs`

<!-- file: src/features/list/infra/http/list_response.rs -->
```rust
use serde::Serialize;

use crate::features::list::domain::list::List;

#[derive(Serialize)]
pub struct ListResponse {
    id: String,
    name: String,
}

impl From<List> for ListResponse {
    fn from(list: List) -> Self {
        Self {
            id: list.id.to_string(),
            name: list.name.into_inner(),
        }
    }
}
```

ListResponse define a forma que o cliente recebe. O ID sai como string, embora seja um ListId nas camadas internas.

### `src/features/list/infra/http/error.rs`

<!-- file: src/features/list/infra/http/error.rs -->
```rust
use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list_name::ListNameError,
    },
    infra::http::error::ApiError,
};

impl From<ListNameError> for ApiError {
    fn from(error: ListNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<ListRepositoryError> for ApiError {
    fn from(error: ListRepositoryError) -> Self {
        match error {
            ListRepositoryError::Busy => Self::ServiceUnavailable,
            _ => Self::Internal,
        }
    }
}
```

As implementações de `From` traduzem erros do domínio e do repositório para `ApiError`. Um nome inválido chega ao HTTP como 400, uma falha de disponibilidade como 503 e as demais falhas de persistência como 500.

### `src/features/list/infra/http/get_list.rs`

<!-- file: src/features/list/infra/http/get_list.rs -->
```rust
use crate::{
    app_state::AppState,
    features::list::{domain::list_id::ListId, infra::http::list_response::ListResponse},
    infra::http::{error::ApiError, path::ApiPath},
};

use axum::{Json, extract::State};

pub async fn get_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .get
        .execute(id)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
```

`ApiPath` entrega um `ListId` válido ao handler. `get.execute(id)` busca a lista e `ok_or_else` transforma a ausência em 404. Se a lista existe, `into()` produz o DTO que `Json` envia ao cliente.

### `src/features/list/infra/http/list_lists.rs`

<!-- file: src/features/list/infra/http/list_lists.rs -->
```rust
use crate::{
    app_state::AppState,
    features::list::infra::http::list_response::ListResponse,
    infra::http::{
        error::ApiError,
        pagination::{ApiPagination, PageResponse},
    },
};

use axum::{Json, extract::State};

pub async fn list_lists(
    State(state): State<AppState>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<ListResponse>>, ApiError> {
    let page = state.lists.list.execute(pagination).await?;

    Ok(Json(PageResponse::from_page(page)))
}
```

`ApiPagination` entrega o limite e o deslocamento já validados. O caso de uso consulta a página e `PageResponse::from_page` converte seus itens para `ListResponse` antes da serialização.

## 13. Implemente as operações de escrita

Com a leitura pronta, implemente criação, atualização e exclusão. Observe o status 201 na criação e o 204 sem corpo na exclusão.

### `src/features/list/infra/http/create_list.rs`

<!-- file: src/features/list/infra/http/create_list.rs -->
```rust
use crate::{
    app_state::AppState,
    features::list::{domain::list_name::ListName, infra::http::list_response::ListResponse},
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
    },
};

use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateListRequest {
    name: String,
}

impl IntoCommand for CreateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

pub async fn create_list(
    State(state): State<AppState>,
    ApiJson(name): ApiJson<CreateListRequest>,
) -> Result<(StatusCode, Json<ListResponse>), ApiError> {
    let list = state.lists.create.execute(name).await?;

    Ok((StatusCode::CREATED, Json(list.into())))
}

#[cfg(test)]
mod tests {
    use crate::features::list::infra::http::create_list::*;
    use axum::{body::Body, extract::FromRequest, http::Request};

    #[tokio::test]
    async fn validates_list_name_during_extraction() {
        let request = Request::builder()
            .header("content-type", "application/json")
            .body(Body::from(r#"{"name":"   "}"#))
            .expect("a requisição de teste deveria ser construída");

        let result = ApiJson::<CreateListRequest>::from_request(request, &()).await;
        assert!(matches!(result, Err(ApiError::BadRequest(_))));
    }
}
```

`ApiJson` desserializa `CreateListRequest` e chama `into_command` para construir um `ListName`. Com o nome validado, o handler chama o serviço e responde 201 com a lista criada. O teste verifica a validação durante a extração.

### `src/features/list/infra/http/update_list.rs`

<!-- file: src/features/list/infra/http/update_list.rs -->
```rust
use crate::{
    app_state::AppState,
    features::list::{
        domain::{list_id::ListId, list_name::ListName},
        infra::http::list_response::ListResponse,
    },
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
        path::ApiPath,
    },
};

use axum::{Json, extract::State};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct UpdateListRequest {
    name: String,
}

impl IntoCommand for UpdateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

pub async fn update_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
    ApiJson(name): ApiJson<UpdateListRequest>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .update
        .execute(id, name)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
```

O handler extrai o ID da URL e o novo nome validado do corpo. Se o caso de uso devolver `None`, a API responde 404. Quando a lista é atualizada, a resposta JSON traz os dados atualizados.

### `src/features/list/infra/http/delete_list.rs`

<!-- file: src/features/list/infra/http/delete_list.rs -->
```rust
use crate::{
    app_state::AppState,
    features::list::{
        app::interfaces::list_repository::DeleteListOutcome, domain::list_id::ListId,
    },
    infra::http::{error::ApiError, path::ApiPath},
};

use axum::{extract::State, http::StatusCode};

pub async fn delete_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.lists.delete.execute(id).await?;

    match outcome {
        DeleteListOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteListOutcome::NotFound => Err(ApiError::NotFound("lista não encontrada".to_string())),
    }
}
```

O caso de uso devolve `Deleted` ou `NotFound`. O handler traduz esses resultados em 204 sem corpo ou 404 com erro em JSON.

## 14. Monte as rotas da feature de listas

Com todos os handlers prontos, reúna as cinco operações no router da feature. Em seguida ele será conectado ao router principal.

### `src/features/list/infra/http/routes.rs`

<!-- file: src/features/list/infra/http/routes.rs -->
```rust
use crate::{
    app_state::AppState,
    features::list::infra::http::{create_list, delete_list, get_list, list_lists, update_list},
};
use axum::{
    Router,
    routing::{get, post},
};
pub fn router() -> Router<AppState> {
    Router::new()
        .route(
            "/lists",
            post(create_list::create_list).get(list_lists::list_lists),
        )
        .route(
            "/lists/{id}",
            get(get_list::get_list)
                .put(update_list::update_list)
                .delete(delete_list::delete_list),
        )
}
```

O router associa `GET` e `POST` a `/lists` e associa `GET`, `PUT` e `DELETE` a `/lists/{id}`. O tipo `Router<AppState>` indica que o estado ainda será fornecido pelo router principal.

## 15. Conecte as rotas ao router principal

Com as rotas da feature completas, monte o router principal em `src/app/`. Ele vai reunir as rotas de listas, a rota de saúde e as respostas para rotas ou métodos indisponíveis.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/app
```

`mkdir -p` prepara `src/app` e cria as pastas pais que estiverem faltando.

Declare `router` em `app/mod.rs`. A declaração dos testes entra na próxima etapa.

### `src/main.rs`

```rust
mod app;
mod app_state;
mod features;
mod infra;
mod shared;

fn main() {}
```

Declare `app` na raiz antes de montar seu router. O corpo de `main` ainda fica vazio.

### `src/app/mod.rs`

```rust
pub mod router;
```

Declare o módulo público `router` para que `main.rs` possa chamá-lo depois de montado.

### `src/app/router.rs`

<!-- file: src/app/router.rs -->
```rust
use axum::Router;

use crate::{
    app_state::AppState, features::list::infra::http::routes as list_routes,
    infra::http::error::ApiError,
};

pub fn router(state: AppState) -> Router {
    Router::new()
        .merge(list_routes::router())
        .route(
            "/health",
            axum::routing::get(|| async { "API funcionando" }),
        )
        .fallback(|| async { ApiError::NotFound("rota não encontrada".to_string()) })
        .method_not_allowed_fallback(|| async { ApiError::MethodNotAllowed })
        .with_state(state)
}
```

`merge` junta as rotas de listas ao router principal. Os fallbacks padronizam as respostas 404 e 405, e `with_state` entrega o estado aos handlers.

Com `app::router::router` pronto, substitua `main.rs` pela versão que declara `app`, abre `todo.db` e sobe o servidor com esse router.

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
mod app;
mod app_state;
mod features;
mod infra;
mod shared;

#[tokio::main]
async fn main() -> Result<(), String> {
    if std::env::args_os().nth(1).is_some() {
        return Err("argumentos extras não são aceitos. Execute com cargo run".to_string());
    }

    let database_path = "todo.db";
    let database = infra::database::sqlite::connection::open_database(database_path)
        .await
        .map_err(|error| format!("não foi possível abrir o banco {database_path}: {error}"))?;
    let state = app_state::AppState::new(database);
    let router = app::router::router(state);

    let address = "127.0.0.1:3000";
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .map_err(|error| {
            format!("não foi possível abrir a porta do servidor em {address}: {error}")
        })?;

    println!("API disponível em http://{address}");

    axum::serve(listener, router)
        .await
        .map_err(|error| format!("falha durante a execução do servidor: {error}"))?;

    Ok(())
}
```

`main.rs` liga as peças que já construímos. `mod app;` registra o módulo que contém o router principal, e `#[tokio::main]` cria o runtime que executa a função assíncrona.

1. **Confira os argumentos.** O primeiro item de `args_os()` costuma ser o caminho do executável. `nth(1)` procura o item seguinte. Se ele existir, `main` devolve `Err` antes de abrir o banco. Por isso, rode `cargo run` sem passar argumentos ao programa.
2. **Abra o banco.** `open_database("todo.db")` abre o arquivo no diretório em que o programa foi executado e aplica os scripts de criação de tabelas e índices pelo SQLx. O `SqlitePool` retornado vai para `AppState::new(database)`, que monta os serviços usados pelos handlers.
3. **Monte as rotas.** `app::router::router(state)` recebe esse estado e devolve o router com as rotas de listas e de saúde. Cada handler poderá acessar os serviços por meio de `State`.
4. **Reserve o endereço e inicie o servidor.** `TcpListener::bind` abre `127.0.0.1:3000` para receber conexões da própria máquina. Depois que a porta estiver disponível, `axum::serve(listener, router)` usa o listener para receber requisições e o router para encaminhá-las ao handler correspondente. O `await` mantém o `main` esperando enquanto o servidor estiver em execução.

As operações de abertura do banco, reserva da porta e execução do servidor podem falhar. Cada `map_err` converte o erro em uma `String` com o contexto da etapa, e `?` devolve esse erro sem executar o próximo passo. `Ok(())` é o retorno se a execução terminar com sucesso.

## 16. Prepare o apoio dos testes HTTP

Com o router montado, prepare o banco em memória e os helpers para enviar requisições de teste.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/app/tests/lists
```

`mkdir -p` prepara `src/app/tests/lists` e cria as pastas pais que estiverem faltando.

### `src/app/mod.rs`

<!-- file: src/app/mod.rs -->
```rust
pub mod router;

#[cfg(test)]
mod tests;
```

`router` segue disponível na aplicação. O novo `mod tests` sob `#[cfg(test)]` inclui a suíte apenas ao compilar os testes.

### `src/app/tests/mod.rs`

<!-- file: src/app/tests/mod.rs -->
```rust
mod errors;
mod lists;
mod support;
```

O módulo separa os testes de erros gerais dos testes de listas. `support` concentra os helpers usados pelos dois.

### `src/app/tests/lists/mod.rs`

<!-- file: src/app/tests/lists/mod.rs -->
```rust
mod creation;
mod deletes;
mod listing;
mod updates;
```

As declarações incluem os cenários de criação, exclusão, consulta e atualização na suíte de listas.

### `src/app/tests/support.rs`

<!-- file: src/app/tests/support.rs -->
```rust
use crate::{
    app::router::router, app_state::AppState, infra::database::sqlite::connection::open_database,
};
use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, Response, StatusCode},
};
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;
pub async fn test_app() -> Router {
    test_app_with_database().await.0
}

pub async fn test_app_with_database() -> (Router, SqlitePool) {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    (router(AppState::new(database.clone())), database)
}

pub async fn request(app: &Router, method: &str, uri: &str, body: &str) -> Response<Body> {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", "application/json")
                .body(Body::from(body.to_owned()))
                .expect("a requisição deveria ser válida"),
        )
        .await
        .expect("o router deveria responder")
}

pub async fn json_body(response: Response<Body>) -> Value {
    let content_type = response
        .headers()
        .get("content-type")
        .expect("a resposta JSON deveria informar Content-Type");
    assert_eq!(content_type, "application/json");
    let bytes = to_bytes(response.into_body(), 1024 * 1024)
        .await
        .expect("o corpo deveria ser legível");
    serde_json::from_slice(&bytes).expect("a resposta deveria conter JSON")
}

pub fn default_page(items: Value) -> Value {
    json!({"items":items,"pagination":{"limit":50,"offset":0,"has_more":false}})
}

pub async fn create_list(app: &Router, name: &str) -> Value {
    let body = json!({"name": name});
    let response = request(app, "POST", "/lists", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub async fn create_list_id(app: &Router) -> String {
    create_list(app, "Escola").await["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual")
        .to_owned()
}
```

Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.

## 17. Teste os erros do router

Com a aplicação de teste pronta, confira as respostas para uma rota desconhecida e um método incorreto.

### `src/app/tests/errors.rs`

<!-- file: src/app/tests/errors.rs -->
```rust
use axum::http::StatusCode;

use crate::app::tests::support::{json_body, request, test_app};

#[tokio::test]
async fn unknown_route_returns_json_not_found() {
    let app = test_app().await;
    let response = request(&app, "GET", "/missing", "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(
        json_body(response).await,
        serde_json::json!({"code": "not_found", "message": "rota não encontrada"})
    );
}

#[tokio::test]
async fn unsupported_method_returns_json_error_and_allowed_methods() {
    let app = test_app().await;
    let response = request(&app, "PATCH", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
    let allow = response
        .headers()
        .get("allow")
        .expect("Allow deveria informar os métodos disponíveis")
        .to_str()
        .expect("Allow deveria conter texto");
    for method in ["GET", "POST"] {
        assert!(
            allow.split(',').any(|value| value.trim() == method),
            "Allow não contém {method}: {allow}"
        );
    }
    assert_eq!(
        json_body(response).await,
        serde_json::json!({"code": "method_not_allowed", "message": "método não permitido"})
    );
}
```

Os dois testes enviam requisições ao router em memória. `GET /missing` verifica o 404 e o JSON `not_found`. `PATCH /lists` verifica o 405, o JSON `method_not_allowed` e se o cabeçalho `Allow` inclui `GET` e `POST`. Assim, o teste distingue uma URL que não existe de uma rota que existe e aceita outros métodos.

## 18. Teste a criação de listas

Com o formato de erro conferido, envie requisições ao POST e verifique o que chega ao banco.

### `src/app/tests/lists/creation.rs`

<!-- file: src/app/tests/lists/creation.rs -->
```rust
use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{default_page, json_body, request, test_app_with_database};

#[tokio::test]
async fn creates_and_persists_list_with_trimmed_name_and_uuid() {
    let (app, database) = test_app_with_database().await;
    let response = request(&app, "POST", "/lists", r#"{"name":"  Compras  "}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    let id = created["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual");
    uuid::Uuid::parse_str(id).expect("o ID retornado deveria ser um UUID válido");
    assert_eq!(created["name"], "Compras");

    let name: String = sqlx::query_scalar("SELECT name FROM lists WHERE id = ?1")
        .bind(id)
        .fetch_one(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(name, "Compras");
}

#[tokio::test]
async fn invalid_requests_return_json_errors_without_creating_lists() {
    let (app, database) = test_app_with_database().await;
    for (body, expected_status, expected_code) in [
        (
            r#"{"name":"   "}"#,
            StatusCode::BAD_REQUEST,
            "invalid_request",
        ),
        (r#"{"name":"#, StatusCode::BAD_REQUEST, "invalid_json"),
        (r#"{}"#, StatusCode::UNPROCESSABLE_ENTITY, "invalid_json"),
        (
            r#"{"name":123}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_json",
        ),
        (
            r#"{"name":"Compras","extra":true}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_json",
        ),
    ] {
        let response = request(&app, "POST", "/lists", body).await;
        assert_eq!(response.status(), expected_status, "{body}");
        let error = json_body(response).await;
        assert_eq!(error["code"], expected_code, "{body}");
        assert!(error["message"].is_string(), "{body}");
    }

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM lists")
        .fetch_one(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(count, 0);

    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}
```

O teste de sucesso confere o UUID, o nome sem espaços nas pontas e a gravação no banco. Os testes de entrada inválida conferem os erros JSON e verificam que nenhuma lista foi criada.

## 19. Teste a leitura de listas

Depois da criação, confira a leitura de uma lista por ID e a listagem no formato paginado.

### `src/app/tests/lists/listing.rs`

<!-- file: src/app/tests/lists/listing.rs -->
```rust
use crate::app::tests::support::{create_list, default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}

#[tokio::test]
async fn returns_created_list_by_id() {
    let app = test_app().await;
    let created = create_list(&app, "Compras").await;
    let id = created["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual");
    let path = format!("/lists/{id}");

    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, created);
}

#[tokio::test]
async fn rejects_invalid_list_id() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists/invalid", "").await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let error = json_body(response).await;
    assert_eq!(error["code"], "invalid_request");
    assert!(error["message"].is_string());
}
```

Os cenários conferem a página vazia, a busca de uma lista pelo ID criado e a rejeição HTTP de um ID inválido.

## 20. Teste atualização e exclusão de listas

Com a leitura verificada, confira como o router responde às duas operações que alteram dados existentes.

### `src/app/tests/lists/updates.rs`

<!-- file: src/app/tests/lists/updates.rs -->
```rust
use crate::app::tests::support::{create_list_id, default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn updates_list_and_exposes_updated_name_in_listing() {
    let app = test_app().await;
    let id = create_list_id(&app).await;
    let path = format!("/lists/{id}");

    let response = request(&app, "PUT", &path, r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::OK);
    let updated = json_body(response).await;
    assert_eq!(updated, json!({"id": id, "name": "Escola"}));
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([updated])));
}
```

O teste envia um `PUT` e consulta a coleção depois para confirmar que o novo nome também aparece na listagem.

### `src/app/tests/lists/deletes.rs`

<!-- file: src/app/tests/lists/deletes.rs -->
```rust
use crate::app::tests::support::{create_list_id, json_body, request, test_app};
use axum::{body::to_bytes, http::StatusCode};
#[tokio::test]
async fn deletes_list_and_returns_not_found_afterwards() {
    let app = test_app().await;
    let id = create_list_id(&app).await;
    let path = format!("/lists/{id}");

    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    assert!(
        to_bytes(response.into_body(), 1024)
            .await
            .expect("o corpo da resposta de exclusão deveria ser legível")
            .is_empty()
    );
    assert_eq!(
        request(&app, "GET", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
    assert_eq!(
        request(&app, "DELETE", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
}
```

O teste exclui uma lista pelo ID e faz um novo `GET` para verificar se o router responde 404.

## 21. Confira esta versão

Com os arquivos desta aula no lugar, execute os comandos abaixo.

Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.

```bash
cargo fmt --check
```

`--check` pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.

```bash
cargo test
```

O resultado esperado é 80 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.

## 22. Confira os arquivos da aula

Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.

```text
lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── app/
    │   ├── mod.rs
    │   ├── router.rs
    │   └── tests/
    │       ├── errors.rs
    │       ├── lists/
    │       │   ├── creation.rs
    │       │   ├── deletes.rs
    │       │   ├── listing.rs
    │       │   ├── mod.rs
    │       │   └── updates.rs
    │       ├── mod.rs
    │       └── support.rs
    ├── app_state.rs
    ├── features/
    │   └── list/
    │       └── infra/
    │           ├── http/
    │           │   ├── create_list.rs
    │           │   ├── delete_list.rs
    │           │   ├── error.rs
    │           │   ├── get_list.rs
    │           │   ├── list_lists.rs
    │           │   ├── list_response.rs
    │           │   ├── mod.rs
    │           │   ├── routes.rs
    │           │   └── update_list.rs
    │           ├── mod.rs
    │           └── services.rs
    ├── infra/
    │   ├── http/
    │   │   ├── error.rs
    │   │   ├── json.rs
    │   │   ├── mod.rs
    │   │   ├── pagination.rs
    │   │   ├── path.rs
    │   │   └── tests/
    │   │       ├── error.rs
    │   │       ├── json.rs
    │   │       ├── mod.rs
    │   │       └── path.rs
    │   └── mod.rs
    └── main.rs
```

## 23. Experimente pelo terminal

Com os testes passando, faça uma requisição ao servidor local e compare o status e o corpo da resposta.

Na pasta lists-and-tasks, inicie o servidor. Abra outro terminal para enviar as requisições.

```bash
cargo run
```

Deixe este processo rodando para que o servidor possa receber os comandos do próximo terminal.

```bash
xh --print=hb POST http://127.0.0.1:3000/lists name=Estudos
```

O `xh` envia `name=Estudos` como campo de texto no JSON, e `--print=hb` mostra o status, os cabeçalhos e o corpo da resposta. A criação deve retornar 201 e incluir o ID da lista. Guarde esse ID para usar no exercício de tarefas.

```bash
xh --print=hb GET http://127.0.0.1:3000/lists limit==2 offset==0
```

Use `==` para enviar parâmetros na URL. A consulta deve retornar 200 com `items` e `pagination`. Pare o servidor com Ctrl+C antes de mudar os arquivos da próxima aula.

## 24. Confira sua compreensão

Depois de experimentar as listas no terminal, revise o caminho da requisição até o handler.

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. Quando o corpo chega com JSON malformado, até onde a requisição avança?

- **A.** Passa pela validação do nome e falha no banco
- **B.** Chega ao caso de uso, que decide o status
- **C.** É rejeitada ao desserializar o corpo, antes de IntoCommand e do handler

<details>
<summary>Ver resposta</summary>

**C.** ApiJson começa com Json&lt;T&gt;. Se a desserialização falhar, o primeiro operador ? propaga a rejeição.

</details>

### 2. A rota /lists existe, mas recebeu PATCH. O que os testes esperam?

- **A.** Status 405, erro em JSON e cabeçalho Allow com GET e POST
- **B.** Status 404, porque qualquer método inválido torna a URL inexistente
- **C.** Status 400, porque o método é validado pelo DTO do corpo

<details>
<summary>Ver resposta</summary>

**A.** O router distingue uma URL inexistente de um método indisponível em uma rota existente. Allow anuncia os métodos aceitos.

</details>

### 3. No xh, qual argumento envia limit como parâmetro na URL?

- **A.** limit=2
- **B.** limit==2
- **C.** limit:=2

<details>
<summary>Ver resposta</summary>

**B.** O xh usa == para a query string. Um = coloca um campo de texto no JSON, e := envia um valor JSON tipado.

</details>
