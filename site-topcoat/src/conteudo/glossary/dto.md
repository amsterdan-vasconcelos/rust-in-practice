---
label: "DTO"
description: "DTO significa Data Transfer Object. É uma estrutura que descreve os dados transferidos entre partes de um sistema, por exemplo em uma resposta HTTP ou entre dois processos. O formato do DTO segue as necessidades de quem recebe os dados."
---

::: example
```rust
struct Perfil {
    nome: String,
    email: String,
}

struct PerfilPublico {
    nome: String,
}

impl From<&Perfil> for PerfilPublico {
    fn from(perfil: &Perfil) -> Self {
        Self {
            nome: perfil.nome.clone(),
        }
    }
}

fn main() {
    let perfil = Perfil {
        nome: String::from("Ana"),
        email: String::from("ana@example.com"),
    };

    let publico = PerfilPublico::from(&perfil);
    assert_eq!(publico.nome, "Ana");
    assert_eq!(perfil.email, "ana@example.com");
}
```
:::

::: steps
- `Perfil` guarda os dados internos. O DTO `PerfilPublico` declara o campo que será enviado na versão pública.
- `From<&Perfil>` define como construir o DTO a partir de um perfil emprestado. A implementação clona só o nome. O perfil original continua disponível com seu e-mail.
:::

::: references
- [Data Transfer Object no catálogo de Martin Fowler](https://martinfowler.com/eaaCatalog/dataTransferObject.html)
:::

