---
label: "Json<T>"
description: "`Json<T>` é um tipo do Axum. Como argumento de uma função de rota, lê o corpo JSON da requisição e o converte para `T`. Como retorno, produz uma resposta JSON a partir de um valor Rust."
---

::: example
```rust
use axum::{Json, Router, routing::post};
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
}
```
:::

::: steps
- `Deserialize` permite ler o JSON recebido como `Saudacao`. O padrão `Json(entrada)` tira o valor Rust de dentro do extrator.
- `Serialize` permite transformar o valor retornado em JSON. Um extrator que consome o corpo, como `Json`, aparece por último na lista de argumentos.
:::

::: implementation
title: "FromRequest para Json<T>"
source: "https://docs.rs/axum/0.8.9/src/axum/json.rs.html#99"
```rust
impl<T, S> FromRequest<S> for Json<T>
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
}
```
Neste trecho do Axum, `Bytes::from_request` lê o corpo e
`Self::from_bytes` tenta converter o JSON para `T` usando Serde.
`JsonRejection` reúne as falhas de extração. Para responder em JSON, o Axum
usa outra trait, `IntoResponse`, e exige que `T` implemente `Serialize`.
:::

::: references
- [Json<T> na documentação do Axum](https://docs.rs/axum/0.8.9/axum/struct.Json.html)
:::

