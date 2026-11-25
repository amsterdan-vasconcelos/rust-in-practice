import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Operador ?",
  description: () => <>O ponto de interrogação <code>?</code> simplifica a propagação de resultados. Em um <code>Result</code>, ele extrai o valor de <code>Ok</code> ou devolve o <code>Err</code> imediatamente para quem chamou a função.</>,
  example: () => (
    <>
      <section class="mt-6">
        <h3 class="inline-code text-lg">A mesma operação com <code>match</code> e com <code>?</code></h3>
        <CodeExample language="rust">{`fn validar_nome(nome: &str) -> Result<String, String> {
    if nome.is_empty() {
        return Err(String::from("Informe um nome."));
    }

    Ok(String::from(nome))
}

fn saudar_com_match(entrada: &str) -> Result<String, String> {
    let nome = match validar_nome(entrada) {
        Ok(valor) => valor,
        Err(erro) => return Err(erro),
    };

    Ok(format!("Olá, {nome}!"))
}

fn saudar_com_interrogacao(entrada: &str) -> Result<String, String> {
    let nome = validar_nome(entrada)?;

    Ok(format!("Olá, {nome}!"))
}

fn main() {
    assert_eq!(saudar_com_match("Ana"), Ok(String::from("Olá, Ana!")));
    assert_eq!(saudar_com_interrogacao("Ana"), saudar_com_match("Ana"));

    assert_eq!(saudar_com_match(""), Err(String::from("Informe um nome.")));
    assert_eq!(saudar_com_interrogacao(""), saudar_com_match(""));
}`}</CodeExample>
        <p class="inline-code mt-3 leading-[1.65] text-muted">
          Com <code>match</code>, escrevemos os dois caminhos. <code>Ok(valor)</code> entrega
          o nome à variável <code>nome</code>. <code>Err(erro)</code> encerra a função com{" "}
          <code>return Err(erro)</code>. A linha <code>let nome = validar_nome(entrada)?;</code>{" "}
          faz as mesmas duas coisas em uma única expressão. As duas versões montam a saudação
          quando recebem <code>"Ana"</code> e devolvem o mesmo erro quando recebem <code>""</code>.
        </p>
      </section>
      <section class="mt-6">
        <h3 class="text-lg">Duas operações que podem falhar</h3>
        <CodeExample language="rust">{`use std::num::ParseIntError;

fn menor_numero(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let primeiro: i32 = a.parse()?;
    let segundo: i32 = b.parse()?;

    Ok(primeiro.min(segundo))
}

fn main() {
    assert_eq!(menor_numero("8", "3").unwrap(), 3);
    assert!(menor_numero("oito", "3").is_err());
    assert!(menor_numero("8", "três").is_err());
}`}</CodeExample>
      </section>
    </>
  ),
  steps: () => (
    <>
      <li><code>parse()</code> tenta transformar texto em um número. Se a primeira conversão falhar, o primeiro <code>?</code> devolve o erro antes de tentar a segunda.</li>
      <li>Se a primeira funcionar e a segunda falhar, o segundo <code>?</code> devolve o erro. O código só compara os números quando as duas conversões produzem <code>Ok</code>.</li>
      <li>Em uma função que devolve <code>Option</code>, <code>?</code> também pode extrair o valor de <code>Some</code> ou retornar <code>None</code> imediatamente.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Try para Result<T, E>"
      source="https://doc.rust-lang.org/src/core/result.rs.html#2165"
      code={`const impl<T, E> ops::Try for Result<T, E> {
    // Tipos associados e from_output omitidos.

    fn branch(self) -> ControlFlow<Self::Residual, Self::Output> {
        match self {
            Ok(v) => ControlFlow::Continue(v),
            Err(e) => ControlFlow::Break(Err(e)),
        }
    }
}`}
    >
      Para um <code>Result</code>, <code>?</code> usa essa decisão: em <code>Continue</code>,
      a expressão produz o valor de <code>Ok</code>. Em <code>Break</code>, a função retorna
      cedo. Quando a função também devolve <code>Result</code>, <code>FromResidual</code> usa
      <code>From</code> para converter o erro ao tipo esperado. O operador <code>?</code>
      está disponível no Rust estável. O uso direto de <code>Try</code> ainda é experimental.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Propagação de erros com ? no Rust Book",
      href: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html#the--operator-shortcut",
    },
  ],
} satisfies GlossaryEntry
