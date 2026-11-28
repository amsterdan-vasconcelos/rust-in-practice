import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "IntoResponse e tuplas de resposta",
  description: () => <>O Axum transforma o retorno do handler em uma resposta HTTP com <code>IntoResponse</code>. <code>StatusCode</code> sozinho pode produzir uma resposta sem corpo. <code>(status, Json(valor))</code> combina status e corpo. É possível acrescentar cabeçalhos como outro elemento da tupla.</>,
  example: () => <CodeExample language="rust">{`use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
};

struct Missing;

impl IntoResponse for Missing {
    fn into_response(self) -> Response {
        (StatusCode::NOT_FOUND, "Recurso ausente").into_response()
    }
}

async fn handler() -> Missing {
    Missing
}`}</CodeExample>,
  references: [
    { label: "IntoResponse e tuplas de resposta — documentação", href: "https://docs.rs/axum/latest/axum/response/index.html#building-responses" },
    { label: "Trait IntoResponse", href: "https://docs.rs/axum/latest/axum/response/trait.IntoResponse.html" },
  ],
} satisfies GlossaryEntry
