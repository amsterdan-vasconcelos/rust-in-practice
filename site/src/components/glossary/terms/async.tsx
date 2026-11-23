import type { GlossaryEntry } from "../Glossary"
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
} satisfies GlossaryEntry
