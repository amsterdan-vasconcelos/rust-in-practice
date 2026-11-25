---
label: "Arc<T>"
description: "`Arc<T>` permite que vários donos compartilhem o mesmo valor. Ele mantém uma contagem atômica de referências. O valor é descartado quando o último `Arc` que o possui é descartado."
---

::: example
```rust
use std::sync::Arc;

fn main() {
    let primeiro = Arc::new(String::from("Olá"));
    let segundo = Arc::clone(&primeiro);

    assert!(Arc::ptr_eq(&primeiro, &segundo));
    drop(primeiro);
    assert_eq!(segundo.as_str(), "Olá");
}
```
:::

::: steps
- `Arc::clone` aumenta a contagem e cria outro acesso ao mesmo valor. `Arc::ptr_eq` confirma que os dois acessos apontam para a mesma alocação.
- `drop(primeiro)` libera um dos acessos. O texto continua disponível porque `segundo` ainda possui uma referência.
- A contagem atômica permite compartilhar um `Arc` entre threads quando o tipo armazenado permite esse compartilhamento.
:::

::: implementation
title: "Clone para Arc<T, A>"
source: "https://doc.rust-lang.org/src/alloc/sync.rs.html#2504"
```rust
impl<T: ?Sized, A: AllocatorClone> Clone for Arc<T, A> {
    fn clone(&self) -> Arc<T, A> {
        let old_size = self.inner().strong.fetch_add(1, Relaxed);

        // Checagem do limite da contagem omitida.

        unsafe { Self::from_inner_in(self.ptr, self.alloc.clone()) }
    }
}
```
`fetch_add(1, Relaxed)` incrementa a contagem de donos de forma atômica.
Depois de verificar o limite da contagem, o método constrói outro `Arc` com o mesmo
ponteiro `self.ptr`. No exemplo acima, a `String` continua na
mesma alocação. O parâmetro `A` é o tipo do alocador.
:::

::: references
- [Arc na biblioteca padrão](https://doc.rust-lang.org/std/sync/struct.Arc.html#cloning-references)
:::

