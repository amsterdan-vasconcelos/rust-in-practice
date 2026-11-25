---
label: "map()"
description: "`map()` aplica uma função a valores. O tipo que recebe a chamada define quais valores são transformados. Podemos usar `map()` em `Option`, `Result` e iteradores."
---

::: example
```rust
fn main() {
    let apelido: Option<&str> = Some("Bia");
    let apelido = apelido.map(|texto| texto.to_string());
    assert_eq!(apelido, Some(String::from("Bia")));

    let ausente: Option<&str> = None;
    assert_eq!(ausente.map(|texto| texto.to_string()), None);

    let sucesso: Result<i32, &str> = Ok(4);
    let falha: Result<i32, &str> = Err("sem número");
    assert_eq!(sucesso.map(|n| n * 2), Ok(8));
    assert_eq!(falha.map(|n| n * 2), Err("sem número"));

    let dobrados: Vec<i32> = [1, 2, 3].into_iter().map(|n| n * 2).collect();
    assert_eq!(dobrados, vec![2, 4, 6]);
}
```
:::

::: steps
- `|n| n * 2` é uma pequena função, chamada closure, que recebe `n` e devolve o dobro.
- Em `Option`, `map()` aplica a função ao valor de `Some`. `None` passa direto. Em `Result`, `map()` transforma o valor de `Ok` e repassa `Err` com o erro original.
- Em um iterador, `map()` transforma cada item à medida que ele é lido. No exemplo, `collect()` percorre o iterador e guarda os resultados em um vetor.
:::

::: implementation
title: "Iterator para Map<I, F>"
source: "https://doc.rust-lang.org/src/core/iter/adapters/map.rs.html#99"
```rust
impl<B, I: Iterator, F> Iterator for Map<I, F>
where
    F: FnMut(I::Item) -> B,
{
    type Item = B;

    fn next(&mut self) -> Option<B> {
        self.iter.next().map(&mut self.f)
    }

    // Demais métodos omitidos.
}
```
`Iterator::map` cria um `Map` que guarda o iterador `I`
e a closure `F`. O `next()` mostrado aqui lê um item do iterador
original e usa `Option::map` para aplicar `F` quando recebe
`Some`. O tipo `B` é o resultado da transformação.
:::

::: references
- [Option::map](https://doc.rust-lang.org/std/option/enum.Option.html#method.map)
- [Result::map](https://doc.rust-lang.org/std/result/enum.Result.html#method.map)
- [Iterator::map](https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.map)
:::

