---
label: "From e Into"
description: "`From` define uma conversão de um tipo de origem para um tipo de destino. `Into` expressa a mesma conversão a partir do valor de origem."
---

::: example
```rust
#[derive(Debug, PartialEq)]
struct Ponto {
    x: i32,
    y: i32,
}

impl From<(i32, i32)> for Ponto {
    fn from((x, y): (i32, i32)) -> Self {
        Self { x, y }
    }
}

fn main() {
    let explicito = Ponto::from((2, 3));
    let inferido: Ponto = (2, 3).into();

    assert_eq!(explicito, inferido);
}
```
:::

::: steps
- Leia `From<(i32, i32)> for Ponto` como “um `Ponto` pode ser construído a partir de uma tupla de dois inteiros”. Dentro desse `impl`, `Self` é `Ponto`.
- A biblioteca padrão fornece `Into<U>` para `T` quando `U` implementa `From<T>`. Por isso, implementar `From` torna disponível o `.into()` correspondente.
- Em `let inferido: Ponto`, a anotação mostra ao compilador qual tipo a chamada `.into()` deve produzir.
:::

::: implementation
title: "Implementação genérica de Into"
source: "https://doc.rust-lang.org/src/core/convert/mod.rs.html#769"
```rust
impl<T, U> Into<U> for T
where
    U: From<T>,
{
    fn into(self) -> U {
        U::from(self)
    }
}
```
Essa versão omite os qualificadores `const` da biblioteca padrão. No exemplo
acima, `T` é `(i32, i32)` e `U` é `Ponto`.
A chamada `(2, 3).into()` chega a `Ponto::from((2, 3))` por essa regra.
:::

::: references
- [Trait From](https://doc.rust-lang.org/std/convert/trait.From.html)
- [Trait Into](https://doc.rust-lang.org/std/convert/trait.Into.html)
:::

