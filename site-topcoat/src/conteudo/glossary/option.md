---
label: "Option<T>"
description: "`Option<T>` é um enum que representa um valor opcional. `Some(valor)` guarda um valor do tipo `T`. `None` representa a ausência desse valor."
---

::: example
```rust
fn main() {
    let ausente: Option<String> = None;
    let vazio = Some(String::new());
    let preenchido = Some(String::from("Volume 1"));
    assert_eq!(Option::<String>::default(), ausente);

    println!("{ausente:?}"); // None
    println!("{vazio:?}"); // Some("")
    println!("{preenchido:?}"); // Some("Volume 1")
}
```
:::

::: steps
- `None` indica que nenhum texto foi informado. A anotação `Option<String>` diz qual tipo seria guardado se houvesse um valor.
- `String::new()` cria uma `String` com zero caracteres. `Some(String::new())` guarda esse texto vazio.
- Um texto preenchido, como `Volume 1`, também fica dentro de `Some`. A variante indica se o valor existe, e o conteúdo informa qual é esse valor.
:::

::: implementation
title: "Default para Option<T>"
source: "https://doc.rust-lang.org/src/core/option.rs.html#2304"
```rust
impl<T> Default for Option<T> {
    fn default() -> Option<T> {
        None
    }
}
```
A implementação, mostrada sem o `const` da biblioteca padrão, escolhe
`None`. Assim, `Option::<String>::default()` representa uma
descrição ausente. Para guardar a descrição vazia, você pode escrever `Some(String::new())`.
:::

::: references
- [Enum Option na biblioteca padrão](https://doc.rust-lang.org/std/option/enum.Option.html)
:::

