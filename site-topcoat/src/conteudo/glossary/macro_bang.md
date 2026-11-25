---
label: "! em macros"
description: "Um `!` depois de um nome, como em `println!`, indica uma chamada de macro. O compilador expande a macro em código durante a compilação."
---

::: example
```rust
fn main() {
    let nome = "Ana";
    println!("Olá, {nome}!");

    let saudacao = format!("Olá, {nome}!");
    assert_eq!(saudacao, "Olá, Ana!");

    let concluido = false;
    assert!(!concluido);
}
```
:::

::: steps
- `println!` imprime o texto no terminal. `format!` usa a mesma sintaxe de formatação e devolve uma `String`. `assert_eq!` verifica se dois valores são iguais.
- Em `!concluido`, o `!` vem antes de um valor booleano e é o operador de negação. Nesse caso, transforma `false` em `true`.
:::

::: references
- [Chamadas de macro na Rust Reference](https://doc.rust-lang.org/reference/macros.html#macro-invocation)
:::

