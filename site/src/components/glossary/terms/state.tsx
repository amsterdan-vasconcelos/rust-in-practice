import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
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
  implementation: () => (
    <TraitImplementation
      title="FromRef para um estado que implementa Clone"
      source="https://docs.rs/axum-core/0.5.6/src/axum_core/extract/from_ref.rs.html#18"
      code={`impl<T> FromRef<T> for T
where
    T: Clone,
{
    fn from_ref(input: &T) -> Self {
        input.clone()
    }
}`}
    >
      Para extrair <code>State&lt;AppState&gt;</code> de um roteador com estado
      <code>AppState</code>, o Axum chama <code>AppState::from_ref</code> com uma referência
      ao estado do roteador. Essa implementação genérica chama <code>clone()</code>. É ela
      que se aplica ao <code>#[derive(Clone)]</code> do exemplo.
    </TraitImplementation>
  ),
  references: [
    {
      label: "State<T> na documentação do Axum",
      href: "https://docs.rs/axum/0.8.9/axum/extract/struct.State.html",
    },
  ],
} satisfies GlossaryEntry
