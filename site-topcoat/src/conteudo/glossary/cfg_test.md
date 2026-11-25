---
label: "#[cfg(test)]"
description: "`#[cfg(test)]` inclui um item quando o Rust está compilando o alvo de testes. É comum usar esse atributo em um módulo que guarda testes e código de apoio a eles."
---

::: example
```rust
fn dobrar(numero: i32) -> i32 {
    numero * 2
}

fn main() {
    println!("{}", dobrar(3));
}

#[cfg(test)]
mod tests {
    use super::dobrar;

    #[test]
    fn dobra_um_numero() {
        assert_eq!(dobrar(3), 6);
    }
}
```
:::

::: steps
- `#[cfg(test)]` controla quando o módulo `tests` entra na compilação. `#[test]` marca uma função para ser executada pela ferramenta de testes.
:::

::: references
- [Atributo #[cfg(test)] no Rust Book](https://doc.rust-lang.org/book/ch11-03-test-organization.html#the-tests-module-and-cfgtest)
:::

