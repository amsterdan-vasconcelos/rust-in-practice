import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Clone",
  description: () => <>A trait <code>Clone</code> permite criar explicitamente outro valor a partir de um valor existente. <code>#[derive(Clone)]</code> pode gerar essa implementação quando os campos também implementam <code>Clone</code>. O exemplo mostra a implementação manual.</>,
  example: () => <CodeExample language="rust">{`#[derive(Debug)]
struct Livro {
    titulo: String,
    subtitulo: Option<String>,
}

impl Clone for Livro {
    fn clone(&self) -> Self {
        Self {
            titulo: self.titulo.clone(),
            subtitulo: self.subtitulo.clone(),
        }
    }
}

fn main() {
    let original = Livro {
        titulo: String::from("Contos"),
        subtitulo: Some(String::from("Volume 1")),
    };

    let mut copia = original.clone();
    copia.titulo.push_str(" ilustrados");

    assert_eq!(original.titulo, "Contos");
    assert_eq!(copia.titulo, "Contos ilustrados");
    println!("{copia:?}");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>clone(&amp;self)</code> recebe o original emprestado e devolve um novo <code>Livro</code>. Por isso ainda podemos usar <code>original</code> depois da chamada.</li>
      <li><code>String::clone</code> cria uma <code>String</code> independente com o mesmo texto. Alterar <code>copia.titulo</code> preserva o título original.</li>
      <li><code>Option::clone</code> clona o conteúdo de <code>Some</code>. Um <code>None</code> continua <code>None</code>.</li>
      <li>O efeito depende do tipo. Clonar um <code>Arc</code>, por exemplo, cria outro acesso ao mesmo valor.</li>
    </>
  ),
} satisfies GlossaryEntry
