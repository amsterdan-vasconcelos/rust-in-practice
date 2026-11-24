import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "async e .await",
  description: () => <>Uma função <code>async</code> devolve um <code>Future</code>, que representa um cálculo que ainda pode estar em andamento. <code>.await</code> obtém o resultado quando o futuro fica pronto e suspende a função enquanto ele precisa esperar.</>,
  example: () => <CodeExample language="rust">{`async fn calcular_dobro(numero: u32) -> u32 {
    numero * 2
}

#[tokio::main]
async fn main() {
    let calculo = calcular_dobro(10);
    let resultado = calculo.await;
    assert_eq!(resultado, 20);
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>calcular_dobro(10)</code> cria o futuro. O código da função é executado quando o futuro começa a ser consultado.</li>
      <li>O exemplo usa Tokio para executar o <code>main</code> assíncrono. Esse cálculo pode ficar pronto na primeira consulta. Um futuro que precisa aguardar, como uma leitura de rede, pode suspender a função.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Future para Ready<T>"
      source="https://doc.rust-lang.org/src/core/future/ready.rs.html#18"
      code={`impl<T> Future for Ready<T> {
    type Output = T;

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<T> {
        Poll::Ready(self.0.take().expect("\`Ready\` polled after completion"))
    }
}`}
    >
      <code>std::future::ready(valor)</code> cria esse futuro. Na primeira consulta,
      <code>poll()</code> retira o valor que estava guardado e devolve <code>Poll::Ready</code>.
      Um futuro que precisa aguardar pode devolver <code>Poll::Pending</code> e usar o contexto
      para pedir que o executor o consulte de novo. Para uma <code>async fn</code>, o compilador
      gera a implementação de <code>Future</code>.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Futuros e a sintaxe async/await no Rust Book",
      href: "https://doc.rust-lang.org/book/ch17-01-futures-and-syntax.html",
    },
  ],
} satisfies GlossaryEntry
