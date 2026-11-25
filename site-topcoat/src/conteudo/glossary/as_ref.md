---
label: "Referências e empréstimos"
description: "Uma referência permite acessar um valor emprestado. `&T` oferece acesso compartilhado. `&mut T` oferece acesso exclusivo para modificar o valor enquanto durar o empréstimo."
---

::: example
```rust
fn contar_letras(texto: &str) -> usize {
    texto.chars().count()
}

fn acrescentar_exclamacao(texto: &mut String) {
    texto.push('!');
}

fn main() {
    let mut nome = String::from("Ana");
    assert_eq!(contar_letras(&nome), 3);

    let trecho: &str = nome.as_ref();
    assert_eq!(contar_letras(trecho), 3);

    acrescentar_exclamacao(&mut nome);
    assert_eq!(nome, "Ana!");
}
```
:::

::: steps
- `contar_letras(&nome)` lê o texto emprestado. A variável `nome` continua disponível depois da chamada.
- `nome.as_ref()` também oferece um `&str` com o mesmo texto, sem copiar os bytes.
- `acrescentar_exclamacao(&mut nome)` recebe um empréstimo mutável e altera a mesma `String`.
:::

::: implementation
title: "AsRef<str> para String"
source: "https://doc.rust-lang.org/src/alloc/string.rs.html#3159"
```rust
impl AsRef<str> for String {
    fn as_ref(&self) -> &str {
        String::as_str(self)
    }
}
```
Essa forma explicita a conversão que a biblioteca padrão faz ao retornar `self`
como `&str`. No exemplo acima, `&nome` faz o empréstimo
e o compilador converte `&String` em `&str` via `Deref`.
A chamada `nome.as_ref()` pede essa referência usando o método da trait.
:::

::: references
- [Referências e empréstimos no Rust Book](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html)
- [Trait AsRef](https://doc.rust-lang.org/std/convert/trait.AsRef.html)
:::

