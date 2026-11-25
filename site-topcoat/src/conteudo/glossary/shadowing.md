---
label: "Shadowing"
description: "Shadowing acontece quando um novo `let` declara uma variável com o mesmo nome de outra. A nova declaração pode ter outro tipo. A partir dela, o nome se refere à nova variável."
---

::: example
```rust
fn main() {
    let quantidade = "42";
    let quantidade: u32 = quantidade.parse().expect("número inteiro");

    assert_eq!(quantidade + 1, 43);
}
```
:::

::: steps
- No lado direito do segundo `let`, `quantidade` ainda é o texto do primeiro `let`. Depois da declaração, o nome passa a identificar o número convertido.
:::

::: references
- [Shadowing no Rust Book](https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html#shadowing)
:::

