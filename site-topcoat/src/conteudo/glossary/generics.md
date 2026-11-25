---
label: "Genéricos"
description: "Um parâmetro de tipo permite escrever uma estrutura ou função que funciona com tipos diferentes. Uma restrição como `T: Display` declara a capacidade que o tipo precisa oferecer para certa operação."
---

::: example
```rust
use std::fmt;

struct Caixa<T> {
    valor: T,
}

impl<T> Caixa<T> {
    fn new(valor: T) -> Self {
        Self { valor }
    }
}

impl<T: fmt::Display> fmt::Display for Caixa<T> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(&self.valor, f)
    }
}

fn main() {
    let numero = Caixa::new(42);
    let texto = Caixa::new(String::from("Olá"));

    assert_eq!(numero.to_string(), "42");
    assert_eq!(texto.to_string(), "Olá");
}
```
:::

::: steps
- `T` representa o tipo do campo `valor`. O compilador deduz esse tipo pelo argumento recebido em `Caixa::new`.
- `new` aceita qualquer `T`. Para implementar `Display` na caixa, escrevemos `T: fmt::Display`. Assim podemos chamar `Display::fmt` para formatar o valor guardado.
- Os tipos concretos são `Caixa<i32>` e `Caixa<String>`. Os dois valores guardados implementam `Display`, então a mesma implementação serve para as duas caixas. Ambas ganham `.to_string()` pela implementação genérica de `ToString`.
:::

::: references
- [Tipos genéricos no Rust Book](https://doc.rust-lang.org/book/ch10-01-syntax.html)
- [Restrições de traits no Rust Book](https://doc.rust-lang.org/book/ch10-02-traits.html#trait-bound-syntax)
:::

