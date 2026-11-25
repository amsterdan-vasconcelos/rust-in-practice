---
label: "String e &str"
description: "Uma `String` possui o armazenamento do texto. Um `&str` é uma referência para ler um texto inteiro ou um trecho dele. Operações de leitura podem trabalhar com o trecho emprestado."
---

::: example
```rust
fn limpar(texto: String) -> String {
    let trecho: &str = texto.trim();
    trecho.to_owned()
}

fn main() {
    let original = String::from("  Bom  dia  ");
    let limpo = limpar(original);

    assert_eq!(limpo, "Bom  dia");
}
```
:::

::: steps
- `trim()` encontra o trecho entre os espaços das pontas e devolve um `&str` que usa o armazenamento original. Os espaços entre as palavras continuam no trecho.
- O trecho emprestado depende da `String` `texto`, que é descartada no fim da função.
- `to_owned()` copia os bytes do trecho para uma nova `String`. A função devolve essa `String`, que continua válida depois que `texto` sai de escopo.
:::

::: implementation
title: "Deref para String"
source: "https://doc.rust-lang.org/src/alloc/string.rs.html#2896"
```rust
impl std::ops::Deref for String {
    type Target = str;

    fn deref(&self) -> &Self::Target {
        String::as_str(self)
    }
}
```
Essa é uma forma equivalente de escrever o `impl` da biblioteca padrão.
`Target = str` permite ao compilador encontrar em `str` um método
como `trim()` quando a chamada parte de uma `String`.
`deref()` fornece a referência para o texto que a `String` já tem.
:::

::: references
- [String na biblioteca padrão](https://doc.rust-lang.org/std/string/struct.String.html)
- [str::trim na biblioteca padrão](https://doc.rust-lang.org/std/primitive.str.html#method.trim)
:::

