---
label: "State<T>"
description: "`State<T>` é o extrator do Axum que disponibiliza um estado configurado no roteador para as funções de rota. `T` é o tipo do estado, como uma struct com uma mensagem ou configurações do aplicativo."
---

::: example
```rust
use axum::{Router, extract::State, routing::get};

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
}
```
:::

::: steps
- `.with_state(estado)` fornece o estado ao roteador. `State(estado): State<AppState>` recebe o valor dentro da função de rota.
- Neste exemplo, a função usa o campo `mensagem` para montar a resposta. Tipos compartilháveis, como `Arc<T>`, também podem fazer parte do estado.
:::

::: implementation
title: "FromRef para um estado que implementa Clone"
source: "https://docs.rs/axum-core/0.5.6/src/axum_core/extract/from_ref.rs.html#18"
```rust
impl<T> FromRef<T> for T
where
    T: Clone,
{
    fn from_ref(input: &T) -> Self {
        input.clone()
    }
}
```
Para extrair `State<AppState>` de um roteador com estado
`AppState`, o Axum chama `AppState::from_ref` com uma referência
ao estado do roteador. Essa implementação genérica chama `clone()`. É ela
que se aplica ao `#[derive(Clone)]` do exemplo.
:::

::: references
- [State<T> na documentação do Axum](https://docs.rs/axum/0.8.9/axum/extract/struct.State.html)
:::

