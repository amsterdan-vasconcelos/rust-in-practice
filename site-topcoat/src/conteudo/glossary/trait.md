---
label: "Trait"
description: "Uma trait dá nome a um comportamento que vários tipos podem oferecer. Neste exemplo, tanto um cachorro quanto um gato podem emitir um som. Cada tipo define qual som vai produzir."
---

::: example
```rust
trait EmitirSom {
    fn emitir_som(&self);
}

struct Cachorro;
struct Gato;

impl EmitirSom for Cachorro {
    fn emitir_som(&self) {
        println!("Au au!");
    }
}

impl EmitirSom for Gato {
    fn emitir_som(&self) {
        println!("Miau!");
    }
}

fn main() {
    let cachorro = Cachorro;
    let gato = Gato;

    cachorro.emitir_som();
    gato.emitir_som();
}
```
:::

::: steps
- `trait EmitirSom` declara o método `emitir_som`. O `&self` permite chamá-lo sobre um valor emprestado.
- `Cachorro` e `Gato` são structs sem campos. Cada bloco `impl` fornece o corpo do método para um dos tipos.
- A chamada tem o mesmo nome nos dois casos. O Rust usa a implementação do tipo do valor que recebeu a chamada.
- `Clone` e `Debug` são exemplos de traits da biblioteca padrão. Em tipos compatíveis, `#[derive(Clone, Debug)]` solicita que o compilador gere essas implementações.
:::

::: references
- [Como definir e implementar traits no Rust Book](https://doc.rust-lang.org/book/ch10-02-traits.html#defining-a-trait)
:::

