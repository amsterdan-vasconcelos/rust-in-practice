---
label: "async e .await"
description: "Uma função `async` devolve um `Future`, que representa um cálculo que ainda pode estar em andamento. `.await` obtém o resultado quando o futuro fica pronto e suspende a função enquanto ele precisa esperar."
---

::: example
```rust
async fn calcular_dobro(numero: u32) -> u32 {
    numero * 2
}

#[tokio::main]
async fn main() {
    let calculo = calcular_dobro(10);
    let resultado = calculo.await;
    assert_eq!(resultado, 20);
}
```
:::

::: steps
- `calcular_dobro(10)` cria o futuro. O código da função é executado quando o futuro começa a ser consultado.
- O exemplo usa Tokio para executar o `main` assíncrono. Esse cálculo pode ficar pronto na primeira consulta. Um futuro que precisa aguardar, como uma leitura de rede, pode suspender a função.
:::

::: implementation
title: "Future para Ready<T>"
source: "https://doc.rust-lang.org/src/core/future/ready.rs.html#18"
```rust
impl<T> Future for Ready<T> {
    type Output = T;

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<T> {
        Poll::Ready(self.0.take().expect("`Ready` polled after completion"))
    }
}
```
`std::future::ready(valor)` cria esse futuro. Na primeira consulta,
`poll()` retira o valor que estava guardado e devolve `Poll::Ready`.
Um futuro que precisa aguardar pode devolver `Poll::Pending` e usar o contexto
para pedir que o executor o consulte de novo. Para uma `async fn`, o compilador
gera a implementação de `Future`.
:::

::: references
- [Futuros e a sintaxe async/await no Rust Book](https://doc.rust-lang.org/book/ch17-01-futures-and-syntax.html)
:::

