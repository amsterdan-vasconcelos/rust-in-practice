import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "to_owned()",
  description: () => <>
    <code>to_owned()</code> é um método da trait <code>ToOwned</code>. Cada implementação define
    em <code>type Owned</code> qual tipo será devolvido. No caso de <code>str</code> e de{" "}
    <code>String</code>, o resultado é uma <code>String</code> com armazenamento próprio.
  </>,
  example: () => (
    <>
      <section class="mt-6">
        <h3 class="text-lg">Quando você tem um <code>&amp;str</code></h3>
        <CodeExample language="rust">{`impl ToOwned for str {
    type Owned = String;

    fn to_owned(&self) -> String {
        unsafe { String::from_utf8_unchecked(self.as_bytes().to_owned()) }
    }
}`}</CodeExample>
        <p class="inline-code mt-3 leading-[1.65] text-muted">
          O <code>impl</code> é para <code>str</code>, e o parâmetro <code>&amp;self</code> do
          método é um <code>&amp;str</code>. <code>as_bytes()</code> empresta os bytes do trecho.
          O <code>to_owned()</code> chamado sobre esses bytes copia o conteúdo para um{" "}
          <code>Vec&lt;u8&gt;</code>. A biblioteca padrão usa esse vetor para construir a{" "}
          <code>String</code> e pode pular a validação porque todo <code>&amp;str</code> já
          contém UTF-8 válido.
        </p>
        <a
          class="mt-2 inline-block text-sm text-rust-deep underline"
          href="https://doc.rust-lang.org/src/alloc/str.rs.html#248"
          target="_blank"
          rel="noopener"
        >
          Código-fonte de ToOwned para str
        </a>
      </section>

      <section class="mt-6">
        <h3 class="text-lg">Quando você tem uma <code>String</code></h3>
        <CodeExample language="rust">{`impl<T> ToOwned for T
where
    T: Clone,
{
    type Owned = T;

    fn to_owned(&self) -> T {
        self.clone()
    }
}`}</CodeExample>
        <p class="inline-code mt-3 leading-[1.65] text-muted">
          Esse trecho da biblioteca padrão vale para todo <code>T</code> que implementa{" "}
          <code>Clone</code>. Como <code>String</code> tem uma implementação de <code>Clone</code>,
          ela se encaixa nessa regra. Nesse caso, <code>T</code> e <code>Owned</code> são{" "}
          <code>String</code>, e <code>to_owned()</code> chama <code>clone()</code> para copiar
          o texto inteiro.
        </p>
        <a
          class="mt-2 inline-block text-sm text-rust-deep underline"
          href="https://doc.rust-lang.org/src/alloc/borrow.rs.html#72"
          target="_blank"
          rel="noopener"
        >
          Código-fonte da implementação genérica
        </a>
      </section>

      <section class="mt-6">
        <h3 class="text-lg">As duas chamadas na prática</h3>
        <p class="mt-2 leading-[1.65] text-muted">
          Os dois primeiros blocos mostram trechos da biblioteca padrão. Execute o programa abaixo para comparar as chamadas.
        </p>
        <CodeExample language="rust">{`fn main() {
    let (trecho, inteiro) = {
        let original = String::from("  Ana  ");
        let sem_espacos: &str = original.trim();

        let trecho: String = sem_espacos.to_owned();
        let inteiro: String = original.to_owned();

        (trecho, inteiro)
    };

    assert_eq!(trecho, "Ana");
    assert_eq!(inteiro, "  Ana  ");
}`}</CodeExample>
      </section>
    </>
  ),
  steps: () => (
    <>
      <li><code>trim()</code> escolhe o trecho sem os espaços das pontas. <code>sem_espacos.to_owned()</code> copia apenas esse trecho.</li>
      <li><code>original.to_owned()</code> clona a <code>String</code> inteira, incluindo os espaços. As duas cópias continuam disponíveis depois que <code>original</code> sai de escopo.</li>
    </>
  ),
  references: [
    {
      label: "Trait ToOwned na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/borrow/trait.ToOwned.html",
    },
  ],
} satisfies GlossaryEntry
