import { Card } from "~/components/ui/card"
import { Glossary } from "~/components/glossary/Glossary"
import { Code, CodeExample } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Modelar ID e nome de lista",
  "Explicar onde entra o ID do proprietário"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie os caminhos desta etapa" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "crie-os-tipos-da-lista", title: "3. Crie os tipos da lista" },
  { id: "confira-a-etapa-antes-de-continuar", title: "4. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "5. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "6. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("list-domain")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Lia e Rui podem ter listas com o mesmo título. A diferença entre as duas está em quem é dono de cada lista. No banco, vamos guardar essa identidade junto com os dados da lista. No domínio, comece pelo ID e pelo nome.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Como a lista carrega a propriedade</p>
            <ol class="grid gap-1">
              <li>Crie um ID específico para listas.</li>
              <li>Valide o nome antes de montar a entidade.</li>
              <li>Vincule a lista ao UserId do dono.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na pasta do projeto, prepare só os diretórios dos arquivos desta aula.</p>
            <Code language="bash">{`mkdir -p src/features/list/domain
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>list</code>, <code>user</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/mod.rs" checkpoint>{`pub mod list;
pub mod user;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>list</code>, <code>user</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>domain</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod domain;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>domain</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>list</code>, <code>list_id</code>, <code>list_name</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/domain/mod.rs" checkpoint>{`pub mod list;
pub mod list_id;
pub mod list_name;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>list</code>, <code>list_id</code>, <code>list_name</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Use um ID próprio para que o compilador diferencie lista de usuário. Depois valide o nome sem misturar essa regra com a identidade do proprietário.</p>
            <Subchapter title={<code>src/features/list/domain/list_id.rs</code>}>
              <p>Mantenha a identidade num tipo próprio. Assim o compilador pode distinguir os IDs, embora todos usem UUID por baixo.</p>
              <Code language="rust" path="src/features/list/domain/list_id.rs" checkpoint>{`use std::{fmt, str::FromStr};

use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ListId(Uuid);

impl ListId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl FromStr for ListId {
    type Err = uuid::Error;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        Uuid::parse_str(value).map(Self)
    }
}

impl fmt::Display for ListId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(formatter)
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::domain::list_id::*;

    #[test]
    fn parses_and_formats_a_uuid_without_changing_its_identity() {
        let value = "550e8400-e29b-41d4-a716-446655440000";
        let id: ListId = value.parse().expect("o UUID de teste deveria ser válido");

        assert_eq!(id.to_string(), value);
        assert_eq!(
            id.to_string()
                .parse::<ListId>()
                .expect("o ID formatado deveria poder ser interpretado novamente"),
            id
        );
    }

    #[test]
    fn rejects_invalid_uuid() {
        assert!("invalid-id".parse::<ListId>().is_err());
    }
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>parses_and_formats_a_uuid_without_changing_its_identity</code>, <code>rejects_invalid_uuid</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/list_name.rs</code>}>
              <p>Receba o nome como um valor já validado nas próximas camadas. O construtor é o lugar em que aplicamos a limpeza e conferimos os limites.</p>
              <Code language="rust" path="src/features/list/domain/list_name.rs" checkpoint>{`use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ListName(String);

#[derive(Debug, Error)]
pub enum ListNameError {
    #[error("o nome da lista não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", ListName::MAX_LENGTH)]
    TooLong,
}

impl ListName {
    pub const MAX_LENGTH: usize = 100;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for ListName {
    type Error = ListNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(ListNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(ListNameError::TooLong);
        }

        let name = if trimmed.len() == value.len() {
            value
        } else {
            trimmed.to_owned()
        };

        Ok(Self(name))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::domain::list_name::*;

    #[test]
    fn trims_name_and_preserves_internal_spaces() {
        let name = ListName::try_from("  Compras  da semana  ".to_string())
            .expect("o nome de teste deveria ser válido");
        assert_eq!(name.as_str(), "Compras  da semana");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_names() {
        for value in ["", " ", "\\t\\n"] {
            assert!(matches!(
                ListName::try_from(value.to_string()),
                Err(ListNameError::Empty)
            ));
        }
    }
    #[test]
    fn enforces_unicode_length_after_trimming() {
        let text = "á".repeat(ListName::MAX_LENGTH);
        let name = ListName::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");
        assert_eq!(name.as_str(), text);
        assert!(matches!(
            ListName::try_from(format!("{text}á")),
            Err(ListNameError::TooLong)
        ));
    }
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>trims_name_and_preserves_internal_spaces</code>, <code>rejects_empty_and_whitespace_only_names</code>, <code>enforces_unicode_length_after_trimming</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/list.rs</code>}>
              <p>Reúna os valores validados que formam a lista. Essa estrutura vai circular entre o caso de uso e o repositório.</p>
              <Code language="rust" path="src/features/list/domain/list.rs" checkpoint>{`use crate::features::list::domain::{list_id::ListId, list_name::ListName};

#[derive(Debug, Clone)]
pub struct List {
    pub id: ListId,
    pub name: ListName,
}
`}</Code>
              <p>O objeto List mantém ID e nome. O repositório recebe o ID de usuário separadamente ao salvar e grava owner_id na tabela. Assim o caso de uso deixa explícito quem faz a operação.</p>
            </Subchapter>
            <CodeExample language="rust" title="Do nome digitado ao nome da lista">{`let name = ListName::try_from("  Estudos de Rust  ".to_string()).unwrap();
assert_eq!(name.as_str(), "Estudos de Rust");
assert!(ListName::try_from("   ".to_string()).is_err());
`}</CodeExample>
            <p>A limpeza afeta as pontas. Os espaços entre as palavras permanecem, e o valor vazio é recusado antes de criar a entidade.</p>
            <CodeExample language="text" title="Um vínculo entre dois tipos de ID">{`List { id: ListId, name: ListName, owner_id: UserId }
`}</CodeExample>
            <p>Esse vínculo é carregado pelo domínio. Quando chegarmos ao repositório, ele será usado para buscar listas da conta certa.</p>
            <Glossary terms={["newtype", "uuid", "thiserror", "domain_validation"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 34 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/
└── mod.rs
src/features/list/
└── mod.rs
src/features/list/domain/
├── list.rs
├── list_id.rs
├── list_name.rs
└── mod.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
