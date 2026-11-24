import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Default",
  description: () => <>A trait <code>Default</code> define como criar um valor padrão para um tipo. Uma implementação manual escolhe os valores dos campos. A sintaxe de atualização de uma struct pode usar essa instância como base.</>,
  example: () => <CodeExample language="rust">{`struct Preferencias {
    idioma: String,
    tamanho_fonte: u8,
    tema_escuro: bool,
}

impl Default for Preferencias {
    fn default() -> Self {
        Self {
            idioma: String::from("pt-BR"),
            tamanho_fonte: 16,
            tema_escuro: false,
        }
    }
}

fn main() {
    let preferencias = Preferencias {
        tema_escuro: true,
        ..Default::default()
    };

    assert_eq!(preferencias.idioma, "pt-BR");
    assert_eq!(preferencias.tamanho_fonte, 16);
    assert!(preferencias.tema_escuro);
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>Preferencias::default()</code> cria uma instância completa, com idioma <code>pt-BR</code>, fonte de tamanho <code>16</code> e tema escuro desativado.</li>
      <li>O tipo do literal indica ao compilador qual implementação de <code>Default</code> chamar em <code>..Default::default()</code>.</li>
      <li><code>tema_escuro</code> recebe <code>true</code> do próprio literal. Os campos omitidos, <code>idioma</code> e <code>tamanho_fonte</code>, vêm da instância padrão.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Default para Vec<T>"
      source="https://doc.rust-lang.org/src/alloc/vec/mod.rs.html#4334"
      code={`impl<T> Default for Vec<T> {
    fn default() -> Vec<T> {
        Vec::new()
    }
}`}
    >
      Nesta versão, omitimos o <code>const</code> usado pela biblioteca padrão.
      <code>Vec::default()</code> chama <code>Vec::new()</code> e devolve um vetor vazio.
      Qualquer <code>T</code> serve, pois nenhum elemento precisa ser construído.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Trait Default na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/default/trait.Default.html",
    },
    {
      label: "Sintaxe de atualização de structs",
      href: "https://doc.rust-lang.org/book/ch05-01-defining-structs.html#creating-instances-with-struct-update-syntax",
    },
  ],
} satisfies GlossaryEntry
