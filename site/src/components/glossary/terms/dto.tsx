import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "DTO",
  description: () => <>DTO significa Data Transfer Object. É uma estrutura que descreve os dados transferidos entre partes de um sistema, por exemplo em uma resposta HTTP ou entre dois processos. O formato do DTO segue as necessidades de quem recebe os dados.</>,
  example: () => <CodeExample language="rust">{`struct Perfil {
    nome: String,
    email: String,
}

struct PerfilPublico {
    nome: String,
}

impl From<&Perfil> for PerfilPublico {
    fn from(perfil: &Perfil) -> Self {
        Self {
            nome: perfil.nome.clone(),
        }
    }
}

fn main() {
    let perfil = Perfil {
        nome: String::from("Ana"),
        email: String::from("ana@example.com"),
    };

    let publico = PerfilPublico::from(&perfil);
    assert_eq!(publico.nome, "Ana");
    assert_eq!(perfil.email, "ana@example.com");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>Perfil</code> guarda os dados internos. O DTO <code>PerfilPublico</code> declara o campo que será enviado na versão pública.</li>
      <li><code>From&lt;&amp;Perfil&gt;</code> define como construir o DTO a partir de um perfil emprestado. A implementação clona só o nome. O perfil original continua disponível com seu e-mail.</li>
    </>
  ),
  references: [
    {
      label: "Data Transfer Object no catálogo de Martin Fowler",
      href: "https://martinfowler.com/eaaCatalog/dataTransferObject.html",
    },
  ],
} satisfies GlossaryEntry
