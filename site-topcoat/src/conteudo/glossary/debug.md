---
label: "Debug"
description: "A trait `Debug` define uma representação para inspecionar um valor durante o desenvolvimento. É possível gerar uma implementação com `#[derive(Debug)]` ou escrever o método `fmt` à mão."
---

::: example
```rust
use std::fmt;

struct Ponto {
    x: i32,
    y: i32,
}

impl fmt::Debug for Ponto {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Ponto")
            .field("x", &self.x)
            .field("y", &self.y)
            .finish()
    }
}

fn main() {
    let ponto = Ponto { x: 2, y: 3 };

    println!("{ponto:?}"); // Ponto { x: 2, y: 3 }
    println!("{ponto:#?}");
}
```
:::

::: steps
- `fmt` recebe o ponto por referência e usa `f` para produzir a representação.
- `debug_struct` define o nome mostrado. Cada chamada a `field` fornece o nome e o valor de um campo. `finish` finaliza a formatação.
- `{:?}` usa a representação compacta. `{:#?}` pede a versão mais espaçada, que neste exemplo mostra um campo por linha.
:::

::: implementation
title: "Debug para slices"
source: "https://doc.rust-lang.org/src/core/fmt/mod.rs.html#3126"
```rust
impl<T: Debug> Debug for [T] {
    fn fmt(&self, f: &mut Formatter<'_>) -> Result {
        f.debug_list().entries(self.iter()).finish()
    }
}
```
A biblioteca padrão monta uma lista para exibir um slice, como `[2, 3]`.
`entries(self.iter())` percorre os elementos e usa a implementação de
`Debug` de cada um. É por isso que o `impl` exige `T: Debug`.
:::

::: references
- [Trait Debug na biblioteca padrão](https://doc.rust-lang.org/std/fmt/trait.Debug.html)
:::

