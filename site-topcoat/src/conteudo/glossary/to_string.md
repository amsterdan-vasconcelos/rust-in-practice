---
label: "to_string()"
description: "`to_string()` é um método da trait `ToString` que devolve uma `String`. A trait `Display` define, pelo método `fmt`, como escrever a representação de um valor. A biblioteca padrão implementa `ToString` para os tipos que implementam `Display`."
---

::: example
```rust
use std::fmt;

struct Temperatura(i32);

impl fmt::Display for Temperatura {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} °C", self.0)
    }
}

fn main() {
    let temperatura = Temperatura(23);
    let texto: String = temperatura.to_string();

    assert_eq!(texto, "23 °C");
    assert_eq!(format!("{temperatura}"), "23 °C");
}
```
:::

::: steps
- `Display::fmt` escreve o número e a unidade no formatador. O padrão `{temperatura}` em `format!` usa essa representação.
- `temperatura.to_string()` também produz `"23 °C"`. A implementação genérica abaixo fornece o método assim que `Temperatura` implementa `Display`.
:::

::: implementation
title: "ToString para T: Display"
source: "https://doc.rust-lang.org/src/alloc/string.rs.html#2967"
```rust
impl<T: fmt::Display + ?Sized> ToString for T {
    fn to_string(&self) -> String {
        <Self as SpecToString>::spec_to_string(self)
    }
}
```
`T: fmt::Display` exige que o tipo implemente `Display`. A marcação
`?Sized` aceita tipos de tamanho desconhecido em tempo de compilação, como
`str`. `SpecToString` é um detalhe interno da biblioteca. No caminho genérico, a
formatação definida por `Display::fmt` escreve em uma `String`.
:::

::: references
- [Trait ToString na biblioteca padrão](https://doc.rust-lang.org/std/string/trait.ToString.html)
- [Trait Display na biblioteca padrão](https://doc.rust-lang.org/std/fmt/trait.Display.html)
:::

