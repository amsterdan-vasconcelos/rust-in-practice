---
label: "Result<T, E>"
description: "`Result<T, E>` é um enum que representa o resultado de uma operação que pode falhar. `Ok(valor)` guarda o valor de sucesso do tipo `T`. `Err(erro)` guarda o erro do tipo `E`."
---

::: example
```rust
fn dividir(dividendo: u32, divisor: u32) -> Result<u32, &'static str> {
    if divisor == 0 {
        return Err("o divisor não pode ser zero");
    }

    Ok(dividendo / divisor)
}

fn main() {
    for resultado in [dividir(12, 3), dividir(12, 0)] {
        match resultado {
            Ok(valor) => println!("Resultado: {valor}"),
            Err(erro) => println!("Erro: {erro}"),
        }
    }
}
```
:::

::: steps
- Neste exemplo, `T` é `u32` e `E` é `&'static str`, o tipo da mensagem literal usada como erro.
- `dividir(12, 3)` devolve `Ok(4)`. Com divisor zero, a função devolve `Err` antes de fazer a divisão.
- `match` permite decidir o que fazer em cada variante. Em uma função que também devolve `Result`, o operador `?` pode devolver um erro antecipadamente para quem chamou.
:::

::: references
- [Enum Result na biblioteca padrão](https://doc.rust-lang.org/std/result/enum.Result.html)
:::

