import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "to_owned()",
  description: () => <><code>to_owned()</code> é um método da trait <code>ToOwned</code>. Quando chamado sobre um <code>&amp;str</code>, ele cria uma <code>String</code> com armazenamento próprio para o texto do trecho.</>,
  example: () => <CodeExample language="rust">{`// Versão didática de to_owned() para &str.
fn copiar_trecho(trecho: &str) -> String {
    let bytes: &[u8] = trecho.as_bytes();
    let copia: Vec<u8> = bytes.to_vec();
    String::from_utf8(copia).expect("&str já é UTF-8 válido")
}

fn main() {
    let nome = {
        let original = String::from("  Ana  ");
        let trecho: &str = original.trim();
        let nome = trecho.to_owned();

        assert_eq!(nome, copiar_trecho(trecho));
        nome
    };

    assert_eq!(nome, "Ana");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>as_bytes()</code> empresta os bytes do trecho. <code>to_vec()</code> copia esses bytes para um <code>Vec&lt;u8&gt;</code> com armazenamento próprio.</li>
      <li><code>String::from_utf8</code> verifica o UTF-8 e usa o armazenamento do vetor para montar a <code>String</code>. A biblioteca padrão pode dispensar essa verificação na implementação de <code>ToOwned</code> para <code>str</code> porque todo <code>&amp;str</code> já contém UTF-8 válido.</li>
      <li><code>original</code> é descartada ao fim do bloco. A <code>String</code> criada por <code>to_owned()</code> sai do bloco e continua disponível em <code>nome</code>.</li>
    </>
  ),
} satisfies GlossaryEntry
