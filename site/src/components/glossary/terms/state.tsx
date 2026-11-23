import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "State<T>",
  description: () => <><code>State&lt;T&gt;</code> é o extrator do Axum que disponibiliza um estado configurado no roteador para as funções de rota. <code>T</code> é o tipo do estado, como uma struct com uma mensagem ou configurações do aplicativo.</>,
  example: () => <CodeExample language="rust">{`use axum::{Router, extract::State, routing::get};

#[derive(Clone)]
struct AppState {
    mensagem: String,
}

async fn inicio(State(estado): State<AppState>) -> String {
    estado.mensagem
}

fn main() {
    let estado = AppState {
        mensagem: String::from("Bem-vindo"),
    };

    let _app: Router = Router::new().route("/", get(inicio)).with_state(estado);
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>.with_state(estado)</code> fornece o estado ao roteador. <code>State(estado): State&lt;AppState&gt;</code> recebe o valor dentro da função de rota.</li>
      <li>Neste exemplo, a função usa o campo <code>mensagem</code> para montar a resposta. Tipos compartilháveis, como <code>Arc&lt;T&gt;</code>, também podem fazer parte do estado.</li>
    </>
  ),
} satisfies GlossaryEntry
