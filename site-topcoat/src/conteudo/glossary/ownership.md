---
label: "Ownership"
description: "Ownership, ou posse, define quem é responsável por um valor e por liberar seus recursos. Uma atribuição pode transferir a posse para outra variável. Uma referência permite emprestar o valor durante uma leitura ou alteração."
---

::: example
```rust
fn mostrar(texto: &str) {
    println!("{texto}");
}

fn main() {
    let nome = String::from("Ana");

    mostrar(&nome);
    assert_eq!(nome, "Ana");

    let destino = nome;
    assert_eq!(destino, "Ana");
}
```
:::

::: steps
- `mostrar(&nome)` empresta o texto. A `String` continua sob a posse de `nome`, por isso podemos usar `nome` depois da chamada.
- `let destino = nome` move a `String` para `destino`. A partir dessa linha, usamos `destino` para acessar o valor. Seus recursos são liberados quando o novo dono sai de escopo.
:::

::: references
- [Posse e movimentação de valores no Rust Book](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
:::

