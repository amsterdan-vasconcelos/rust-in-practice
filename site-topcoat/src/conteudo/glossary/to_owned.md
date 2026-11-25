---
label: "to_owned()"
description: "`to_owned()` é um método da trait `ToOwned`. Cada implementação define\nem `type Owned` qual tipo será devolvido. No caso de `str` e de\n`String`, o resultado é uma `String` com armazenamento próprio."
---

::: example
## Quando você tem um `&str`
```rust
impl ToOwned for str {
    type Owned = String;

    fn to_owned(&self) -> String {
        unsafe { String::from_utf8_unchecked(self.as_bytes().to_owned()) }
    }
}
```
O `impl` é para `str`, e o parâmetro `&self` do
método é um `&str`. `as_bytes()` empresta os bytes do trecho.
O `to_owned()` chamado sobre esses bytes copia o conteúdo para um
`Vec<u8>`. A biblioteca padrão usa esse vetor para construir a
`String` e pode pular a validação porque todo `&str` já
contém UTF-8 válido.
Código-fonte de ToOwned para str
## Quando você tem uma `String`
```rust
impl<T> ToOwned for T
where
    T: Clone,
{
    type Owned = T;

    fn to_owned(&self) -> T {
        self.clone()
    }
}
```
Esse trecho da biblioteca padrão vale para todo `T` que implementa
`Clone`. Como `String` tem uma implementação de `Clone`,
ela se encaixa nessa regra. Nesse caso, `T` e Owned são
String, e to_owned() chama clone() para copiar
o texto inteiro.
Código-fonte da implementação genérica
## As duas chamadas na prática
Os dois primeiros blocos mostram trechos da biblioteca padrão. Execute o programa abaixo para comparar as chamadas.
```rust
fn main() {
    let (trecho, inteiro) = {
        let original = String::from("  Ana  ");
        let sem_espacos: &str = original.trim();

        let trecho: String = sem_espacos.to_owned();
        let inteiro: String = original.to_owned();

        (trecho, inteiro)
    };

    assert_eq!(trecho, "Ana");
    assert_eq!(inteiro, "  Ana  ");
}
```
:::

::: steps
- `trim()` escolhe o trecho sem os espaços das pontas. `sem_espacos.to_owned()` copia apenas esse trecho.
- `original.to_owned()` clona a `String` inteira, incluindo os espaços. As duas cópias continuam disponíveis depois que `original` sai de escopo.
:::

::: references
- [Trait ToOwned na biblioteca padrão](https://doc.rust-lang.org/std/borrow/trait.ToOwned.html)
:::

