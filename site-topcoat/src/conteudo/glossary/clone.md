---
label: "Clone"
description: "A trait `Clone` permite criar explicitamente outro valor a partir de um valor existente. `#[derive(Clone)]` pode gerar essa implementação quando os campos também implementam `Clone`. O exemplo mostra a implementação manual."
---

::: example
```rust
#[derive(Debug)]
struct Livro {
    titulo: String,
    subtitulo: Option<String>,
}

impl Clone for Livro {
    fn clone(&self) -> Self {
        Self {
            titulo: self.titulo.clone(),
            subtitulo: self.subtitulo.clone(),
        }
    }
}

fn main() {
    let original = Livro {
        titulo: String::from("Contos"),
        subtitulo: Some(String::from("Volume 1")),
    };

    let mut copia = original.clone();
    copia.titulo.push_str(" ilustrados");

    assert_eq!(original.titulo, "Contos");
    assert_eq!(copia.titulo, "Contos ilustrados");
    println!("{copia:?}");
}
```
:::

::: steps
- `clone(&self)` recebe o original emprestado e devolve um novo `Livro`. Por isso ainda podemos usar `original` depois da chamada.
- `String::clone` cria uma `String` independente com o mesmo texto. Alterar `copia.titulo` preserva o título original.
- `Option::clone` clona o conteúdo de `Some`. Um `None` continua `None`.
- O efeito depende do tipo. Clonar um `Arc`, por exemplo, cria outro acesso ao mesmo valor.
:::

::: implementation
title: "Clone para Option<T>"
source: "https://doc.rust-lang.org/src/core/option.rs.html#2271"
```rust
impl<T: Clone> Clone for Option<T> {
    fn clone(&self) -> Self {
        match self {
            Some(x) => Some(x.clone()),
            None => None,
        }
    }
}
```
Essa versão mostra só `clone()` e usa a sintaxe estável para os limites
da trait. Se `subtitulo` for `Some`, a chamada a
`x.clone()` clona a `String` guardada. Para `None`,
basta devolver a mesma variante.
:::

::: references
- [Trait Clone na biblioteca padrão](https://doc.rust-lang.org/std/clone/trait.Clone.html)
:::

