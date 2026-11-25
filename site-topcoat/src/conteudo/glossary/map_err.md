---
label: "map_err()"
description: "`map_err()` transforma o erro dentro de um `Result`. Em `Err`, chama a função passada e guarda o retorno em um novo `Err`. Em `Ok`, repassa o valor de sucesso."
---

::: example
```rust
fn ler_idade(texto: &str) -> Result<u32, String> {
    texto
        .parse::<u32>()
        .map_err(|erro| format!("idade inválida: {erro}"))
}

fn main() {
    assert_eq!(ler_idade("20"), Ok(20));

    let erro = ler_idade("vinte").unwrap_err();
    assert!(erro.starts_with("idade inválida: "));
}
```
:::

::: steps
- `parse::<u32>()` devolve um `Result` com o número ou um erro de conversão. `map_err()` usa `format!` para acrescentar contexto e devolver uma `String` no caso de erro.
- Quando `parse()` devolve `Ok(20)`, a função passada a `map_err()` fica sem ser chamada. O resultado continua `Ok(20)`.
:::

::: references
- [Result::map_err na biblioteca padrão](https://doc.rust-lang.org/std/result/enum.Result.html#method.map_err)
:::

