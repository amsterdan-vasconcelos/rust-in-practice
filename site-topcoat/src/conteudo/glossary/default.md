---
label: "Default"
description: "A trait `Default` define como criar um valor padrão para um tipo. Uma implementação manual escolhe os valores dos campos. A sintaxe de atualização de uma struct pode usar essa instância como base."
---

::: example
```rust
struct Preferencias {
    idioma: String,
    tamanho_fonte: u8,
    tema_escuro: bool,
}

impl Default for Preferencias {
    fn default() -> Self {
        Self {
            idioma: String::from("pt-BR"),
            tamanho_fonte: 16,
            tema_escuro: false,
        }
    }
}

fn main() {
    let preferencias = Preferencias {
        tema_escuro: true,
        ..Default::default()
    };

    assert_eq!(preferencias.idioma, "pt-BR");
    assert_eq!(preferencias.tamanho_fonte, 16);
    assert!(preferencias.tema_escuro);
}
```
:::

::: steps
- `Preferencias::default()` cria uma instância completa, com idioma `pt-BR`, fonte de tamanho `16` e tema escuro desativado.
- O tipo do literal indica ao compilador qual implementação de `Default` chamar em `..Default::default()`.
- `tema_escuro` recebe `true` do próprio literal. Os campos omitidos, `idioma` e `tamanho_fonte`, vêm da instância padrão.
:::

::: implementation
title: "Default para Vec<T>"
source: "https://doc.rust-lang.org/src/alloc/vec/mod.rs.html#4334"
```rust
impl<T> Default for Vec<T> {
    fn default() -> Vec<T> {
        Vec::new()
    }
}
```
Nesta versão, omitimos o `const` usado pela biblioteca padrão.
`Vec::default()` chama `Vec::new()` e devolve um vetor vazio.
Qualquer `T` serve, pois nenhum elemento precisa ser construído.
:::

::: references
- [Trait Default na biblioteca padrão](https://doc.rust-lang.org/std/default/trait.Default.html)
- [Sintaxe de atualização de structs](https://doc.rust-lang.org/book/ch05-01-defining-structs.html#creating-instances-with-struct-update-syntax)
:::

