import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Json<T>",
  description: () => <><code>Json&lt;T&gt;</code> é um tipo do Axum. Como argumento de uma função de rota, lê o corpo JSON da requisição e o converte para <code>T</code>. Como retorno, produz uma resposta JSON a partir de um valor Rust.</>,
  example: () => <CodeExample language="rust">{`use axum::{Json, Router, routing::post};
use serde::{Deserialize, Serialize};

#[derive(Deserialize, Serialize)]
struct Saudacao {
    nome: String,
}

async fn repetir(Json(entrada): Json<Saudacao>) -> Json<Saudacao> {
    Json(entrada)
}

fn main() {
    let _app: Router = Router::new().route("/saudacao", post(repetir));
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>Deserialize</code> permite ler o JSON recebido como <code>Saudacao</code>. O padrão <code>Json(entrada)</code> tira o valor Rust de dentro do extrator.</li>
      <li><code>Serialize</code> permite transformar o valor retornado em JSON. Um extrator que consome o corpo, como <code>Json</code>, aparece por último na lista de argumentos.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="FromRequest para Json<T>"
      source="https://docs.rs/axum/0.8.9/src/axum/json.rs.html#99"
      code={`impl<T, S> FromRequest<S> for Json<T>
where
    T: DeserializeOwned,
    S: Send + Sync,
{
    type Rejection = JsonRejection;

    async fn from_request(req: Request, state: &S) -> Result<Self, Self::Rejection> {
        // Verificação do Content-Type omitida.
        let bytes = Bytes::from_request(req, state).await?;
        Self::from_bytes(&bytes)
    }
}`}
    >
      Neste trecho do Axum, <code>Bytes::from_request</code> lê o corpo e
      <code>Self::from_bytes</code> tenta converter o JSON para <code>T</code> usando Serde.
      <code>JsonRejection</code> reúne as falhas de extração. Para responder em JSON, o Axum
      usa outra trait, <code>IntoResponse</code>, e exige que <code>T</code> implemente <code>Serialize</code>.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Json<T> na documentação do Axum",
      href: "https://docs.rs/axum/0.8.9/axum/struct.Json.html",
    },
  ],
} satisfies GlossaryEntry
