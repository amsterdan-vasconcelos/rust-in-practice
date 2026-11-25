---
label: "Crate"
description: "Uma crate é uma unidade de compilação do Rust. No Cargo, um executável costuma ter `src/main.rs` como raiz e uma biblioteca costuma ter `src/lib.rs`. O prefixo `crate::` começa na raiz da crate atual."
---

::: example
```rust
mod saudacao {
    pub fn mensagem() -> &'static str {
        "Olá"
    }
}

fn main() {
    let texto = crate::saudacao::mensagem();
    println!("{texto}");
}
```
:::

::: steps
- `crate::saudacao::mensagem` parte da raiz, entra no módulo `saudacao` e encontra a função `mensagem`.
:::

::: references
- [Pacotes e crates no Rust Book](https://doc.rust-lang.org/book/ch07-01-packages-and-crates.html)
- [Caminhos começando com crate::](https://doc.rust-lang.org/reference/paths.html#r-paths.qualifiers.crate)
:::

