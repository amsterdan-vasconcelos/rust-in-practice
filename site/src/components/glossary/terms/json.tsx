import type { GlossaryEntry } from "../Glossary"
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
} satisfies GlossaryEntry
