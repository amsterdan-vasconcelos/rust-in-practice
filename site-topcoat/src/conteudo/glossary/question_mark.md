---
label: "Operador ?"
description: "O ponto de interrogação `?` simplifica a propagação de resultados. Em um `Result`, ele extrai o valor de `Ok` ou devolve o `Err` imediatamente para quem chamou a função."
---

::: example
## A mesma operação com `match` e com `?`
```rust
fn validar_nome(nome: &str) -> Result<String, String> {
    if nome.is_empty() {
        return Err(String::from("Informe um nome."));
    }

    Ok(String::from(nome))
}

fn saudar_com_match(entrada: &str) -> Result<String, String> {
    let nome = match validar_nome(entrada) {
        Ok(valor) => valor,
        Err(erro) => return Err(erro),
    };

    Ok(format!("Olá, {nome}!"))
}

fn saudar_com_interrogacao(entrada: &str) -> Result<String, String> {
    let nome = validar_nome(entrada)?;

    Ok(format!("Olá, {nome}!"))
}

fn main() {
    assert_eq!(saudar_com_match("Ana"), Ok(String::from("Olá, Ana!")));
    assert_eq!(saudar_com_interrogacao("Ana"), saudar_com_match("Ana"));

    assert_eq!(saudar_com_match(""), Err(String::from("Informe um nome.")));
    assert_eq!(saudar_com_interrogacao(""), saudar_com_match(""));
}
```
Com `match`, escrevemos os dois caminhos. `Ok(valor)` entrega
o nome à variável `nome`. `Err(erro)` encerra a função com
`return Err(erro)`. A linha `let nome = validar_nome(entrada)?;`
faz as mesmas duas coisas em uma única expressão. As duas versões montam a saudação
quando recebem `"Ana"` e devolvem o mesmo erro quando recebem `""`.
## Duas operações que podem falhar
```rust
use std::num::ParseIntError;

fn menor_numero(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let primeiro: i32 = a.parse()?;
    let segundo: i32 = b.parse()?;

    Ok(primeiro.min(segundo))
}

fn main() {
    assert_eq!(menor_numero("8", "3").unwrap(), 3);
    assert!(menor_numero("oito", "3").is_err());
    assert!(menor_numero("8", "três").is_err());
}
```
:::

::: steps
- `parse()` tenta transformar texto em um número. Se a primeira conversão falhar, o primeiro `?` devolve o erro antes de tentar a segunda.
- Se a primeira funcionar e a segunda falhar, o segundo `?` devolve o erro. O código só compara os números quando as duas conversões produzem `Ok`.
- Em uma função que devolve `Option`, `?` também pode extrair o valor de `Some` ou retornar `None` imediatamente.
:::

::: implementation
title: "Try para Result<T, E>"
source: "https://doc.rust-lang.org/src/core/result.rs.html#2165"
```rust
const impl<T, E> ops::Try for Result<T, E> {
    // Tipos associados e from_output omitidos.

    fn branch(self) -> ControlFlow<Self::Residual, Self::Output> {
        match self {
            Ok(v) => ControlFlow::Continue(v),
            Err(e) => ControlFlow::Break(Err(e)),
        }
    }
}
```
Para um `Result`, `?` usa essa decisão: em `Continue`,
a expressão produz o valor de `Ok`. Em `Break`, a função retorna
cedo. Quando a função também devolve `Result`, `FromResidual` usa
`From` para converter o erro ao tipo esperado. O operador `?`
está disponível no Rust estável. O uso direto de `Try` ainda é experimental.
:::

::: references
- [Propagação de erros com ? no Rust Book](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html#the--operator-shortcut)
:::

