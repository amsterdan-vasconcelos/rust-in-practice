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
  "Modelar uma tarefa com ListId",
  "Distinguir descrição ausente de texto vazio"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie os caminhos desta etapa" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "de-tipos-aos-campos-da-tarefa", title: "3. Dê tipos aos campos da tarefa" },
  { id: "monte-a-tarefa-e-seu-vinculo", title: "4. Monte a tarefa e seu vínculo" },
  { id: "confira-a-etapa-antes-de-continuar", title: "5. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "6. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "7. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("task-domain")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Uma tarefa pertence a uma lista. Quando as consultas chegarem ao banco, vamos usar a lista para descobrir a quem pertence a tarefa. Por agora, o domínio só precisa representar esse vínculo.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">A tarefa tem identidade e tem lista</p>
            <ol class="grid gap-1">
              <li>Separe TaskId dos IDs de usuário e lista.</li>
              <li>Valide nome e descrição com seus próprios tipos.</li>
              <li>Guarde o ListId que liga a tarefa ao proprietário.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na pasta do projeto, prepare só os diretórios dos arquivos desta aula.</p>
            <Code language="bash">{`mkdir -p src/features/task/domain
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>list</code>, <code>task</code>, <code>user</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/mod.rs" checkpoint>{`pub mod list;
pub mod task;
pub mod user;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>list</code>, <code>task</code>, <code>user</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>domain</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod domain;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>domain</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>task</code>, <code>task_description</code>, <code>task_id</code>, <code>task_name</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/domain/mod.rs" checkpoint>{`pub mod task;
pub mod task_description;
pub mod task_id;
pub mod task_name;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>task</code>, <code>task_description</code>, <code>task_id</code>, <code>task_name</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Crie ID, nome e descrição antes da entidade. Preserve a descrição como a pessoa digitou, pois espaços e quebras de linha fazem parte do texto.</p>
            <Subchapter title={<code>src/features/task/domain/task_id.rs</code>}>
              <p>Mantenha a identidade num tipo próprio. Assim o compilador pode distinguir os IDs, embora todos usem UUID por baixo.</p>
              <Code language="rust" path="src/features/task/domain/task_id.rs" checkpoint>{`use std::{fmt, str::FromStr};

use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TaskId(Uuid);

impl TaskId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl FromStr for TaskId {
    type Err = uuid::Error;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        Uuid::parse_str(value).map(Self)
    }
}

impl fmt::Display for TaskId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(formatter)
    }
}

#[cfg(test)]
mod tests {
    use crate::features::task::domain::task_id::*;

    #[test]
    fn parses_and_formats_a_uuid_without_changing_its_identity() {
        let value = "550e8400-e29b-41d4-a716-446655440000";
        let id: TaskId = value.parse().expect("o UUID de teste deveria ser válido");

        assert_eq!(id.to_string(), value);
        assert_eq!(
            id.to_string()
                .parse::<TaskId>()
                .expect("o ID formatado deveria poder ser interpretado novamente"),
            id
        );
    }

    #[test]
    fn rejects_invalid_uuid() {
        assert!("invalid-id".parse::<TaskId>().is_err());
    }
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>parses_and_formats_a_uuid_without_changing_its_identity</code>, <code>rejects_invalid_uuid</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/task_name.rs</code>}>
              <p>Receba o nome como um valor já validado nas próximas camadas. O construtor é o lugar em que aplicamos a limpeza e conferimos os limites.</p>
              <Code language="rust" path="src/features/task/domain/task_name.rs" checkpoint>{`use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TaskName(String);

#[derive(Debug, Error)]
pub enum TaskNameError {
    #[error("o nome da tarefa não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", TaskName::MAX_LENGTH)]
    TooLong,
}

impl TaskName {
    pub const MAX_LENGTH: usize = 200;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for TaskName {
    type Error = TaskNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(TaskNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(TaskNameError::TooLong);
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
    use crate::features::task::domain::task_name::*;

    #[test]
    fn trims_name_and_preserves_internal_spaces() {
        let name = TaskName::try_from("  Compras  da semana  ".to_string())
            .expect("o nome de teste deveria ser válido");
        assert_eq!(name.as_str(), "Compras  da semana");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_names() {
        for value in ["", " ", "\\t\\n"] {
            assert!(matches!(
                TaskName::try_from(value.to_string()),
                Err(TaskNameError::Empty)
            ));
        }
    }
    #[test]
    fn enforces_unicode_length_after_trimming() {
        let text = "á".repeat(TaskName::MAX_LENGTH);
        let name = TaskName::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");
        assert_eq!(name.as_str(), text);
        assert!(matches!(
            TaskName::try_from(format!("{text}á")),
            Err(TaskNameError::TooLong)
        ));
    }
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>trims_name_and_preserves_internal_spaces</code>, <code>rejects_empty_and_whitespace_only_names</code>, <code>enforces_unicode_length_after_trimming</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/task_description.rs</code>}>
              <p>Prepare um tipo para a descrição quando ela existir. A escolha entre informar ou omitir esse valor pertence à estrutura que vai usá-lo.</p>
              <Code language="rust" path="src/features/task/domain/task_description.rs" checkpoint>{`use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TaskDescription(String);

#[derive(Debug, Error)]
pub enum TaskDescriptionError {
    #[error(
        "a descrição não pode exceder {} caracteres",
        TaskDescription::MAX_LENGTH
    )]
    TooLong,
}

impl TaskDescription {
    pub const MAX_LENGTH: usize = 5_000;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for TaskDescription {
    type Error = TaskDescriptionError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        if value.chars().count() > Self::MAX_LENGTH {
            return Err(TaskDescriptionError::TooLong);
        }
        Ok(Self(value))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::task::domain::task_description::*;

    #[test]
    fn preserves_description_formatting() {
        let text = "  Comprar frutas\\nComparar preços  ";
        let description =
            TaskDescription::try_from(text.to_string()).expect("a descrição deveria ser válida");
        assert_eq!(description.as_str(), text);
    }

    #[test]
    fn accepts_empty_and_whitespace_only_descriptions() {
        for text in ["", "   ", "\\t\\n"] {
            let description = TaskDescription::try_from(text.to_string()).unwrap();
            assert_eq!(description.as_str(), text);
        }
    }

    #[test]
    fn enforces_unicode_length_without_trimming() {
        let text = "🦀".repeat(TaskDescription::MAX_LENGTH);
        let description =
            TaskDescription::try_from(text.clone()).expect("o limite deveria ser aceito");
        assert_eq!(description.as_str(), text);
        assert!(matches!(
            TaskDescription::try_from(format!("{text} ")),
            Err(TaskDescriptionError::TooLong)
        ));
    }
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>preserves_description_formatting</code>, <code>accepts_empty_and_whitespace_only_descriptions</code>, <code>enforces_unicode_length_without_trimming</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="rust" title="Quando o texto vira um campo válido">{`let name = TaskName::try_from("  Ler o capítulo  ".to_string()).unwrap();
assert_eq!(name.as_str(), "Ler o capítulo");
assert!(matches!(
    TaskName::try_from("  ".to_string()),
    Err(TaskNameError::Empty)
));
`}</CodeExample>
            <p>Nome e descrição têm regras próprias. Uma descrição ausente pode ser representada por <code>None</code> na entidade.</p>
            <Glossary terms={["uuid", "option", "domain_validation", "newtype", "thiserror"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Com os valores validados, reúna os campos. O ListId liga a tarefa à lista e o Option distingue a presença da descrição.</p>
            <Subchapter title={<code>src/features/task/domain/task.rs</code>}>
              <p>Reúna os valores validados que formam a tarefa. Essa estrutura vai circular entre o caso de uso e o repositório.</p>
              <Code language="rust" path="src/features/task/domain/task.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
};

#[derive(Debug, Clone)]
pub struct Task {
    pub id: TaskId,
    pub list_id: ListId,
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}
`}</Code>
              <p><code>ListId</code> liga a tarefa à lista. <code>Option&lt;TaskDescription&gt;</code> representa o estado da tarefa já criada. <code>None</code> significa que ela está sem descrição. <code>Some</code> guarda o texto, inclusive quando ele é vazio.</p>
              <p>Quando atualizarmos uma tarefa, o pedido poderá significar manter, apagar ou substituir a descrição. Vamos representar essas três instruções em um tipo próprio do comando. A entidade guarda o resultado da alteração.</p>
            </Subchapter>
            <CodeExample language="text" title="O vínculo que o repositório vai seguir">{`TaskId → tarefa → ListId → lista → UserId do proprietário
`}</CodeExample>
            <p>A tarefa guarda o ID da lista. A autorização vai consultar a propriedade da lista que a contém.</p>
            <Glossary terms={["option", "ownership"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 59 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/
└── mod.rs
src/features/task/
└── mod.rs
src/features/task/domain/
├── mod.rs
├── task.rs
├── task_description.rs
├── task_id.rs
└── task_name.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
