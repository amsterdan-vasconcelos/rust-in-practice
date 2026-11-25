---
label: "Mutex<T>"
description: "Um `Mutex<T>` protege um valor para que apenas um acesso à área protegida aconteça por vez. No `Mutex` da biblioteca padrão, `lock()` espera até conseguir adquirir o bloqueio e devolve um guard quando tem sucesso."
---

::: example
```rust
use std::sync::Mutex;

fn main() {
    let contador = Mutex::new(0);

    {
        let mut guard = contador.lock().unwrap();
        *guard += 1;
    }

    assert_eq!(*contador.lock().unwrap(), 1);
}
```
:::

::: steps
- `*guard` acessa o valor protegido. O exemplo usa o guard mutável para incrementar o contador.
- Quando `guard` sai de escopo, seu descarte libera o bloqueio. A aquisição seguinte consegue ler o contador atualizado.
:::

::: implementation
title: "Drop para MutexGuard"
source: "https://doc.rust-lang.org/src/std/sync/poison/mutex.rs.html#741"
```rust
impl<T: ?Sized> Drop for MutexGuard<'_, T> {
    fn drop(&mut self) {
        unsafe {
            self.lock.poison.done(&self.poison);
            self.lock.inner.unlock();
        }
    }
}
```
Quando o guard é descartado, o Rust chama seu método `Drop::drop`.
A biblioteca registra se ocorreu um pânico enquanto o guard protegia o valor e chama
`unlock()` para liberar o bloqueio.
:::

::: references
- [Mutex::lock na biblioteca padrão](https://doc.rust-lang.org/std/sync/struct.Mutex.html#method.lock)
:::

