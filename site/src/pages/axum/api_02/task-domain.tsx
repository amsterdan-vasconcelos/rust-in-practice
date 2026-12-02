import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Modelar TaskId, TaskName e TaskDescription",
  "Reutilizar ListId no vínculo da tarefa",
  "Preservar distinção entre None e descrição vazia"
]

const chapters = {
  chapter1: { id: "declare-a-feature-de-tarefas", title: "1. Declare a feature de tarefas" },
  chapter2: { id: "modele-id-nome-e-descricao-da-tarefa", title: "2. Modele o ID e o nome da tarefa" },
  taskDescription: { id: "modele-a-descricao-da-tarefa", title: "3. Modele a descrição da tarefa" },
  chapter3: { id: "monte-e-teste-a-entidade-task", title: "4. Monte a entidade Task" },
  prepareDomainTests: { id: "declare-os-testes-do-dominio", title: "5. Declare os testes do domínio" },
  testDomain: { id: "teste-id-e-nome", title: "6. Teste ID e nome" },
  testDescription: { id: "teste-a-descricao", title: "7. Teste a descrição" },
  chapter4: { id: "confira-esta-versao", title: "8. Confira esta versão" },
  chapter5: { id: "confira-os-arquivos-da-aula", title: "9. Confira os arquivos da aula" },
  chapter6: { id: "confira-sua-compreensao", title: "10. Confira sua compreensão" },
}

export default function TaskDomainLesson() {
  const { lesson, total, pagination } = getLessonPage("06-task-domain")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>Com as listas funcionando, registre a segunda feature. O domínio da tarefa pode usar ListId para representar seu vínculo com uma lista.</p>
            <p>Na raiz de lists-and-tasks, crie as pastas usadas neste capítulo.</p>
            <Code language="bash">{`mkdir -p src/features/task/domain
`}</Code>
            <p><code>mkdir -p</code> prepara <code>src/features/task/domain</code> e cria as pastas pais que estiverem faltando.</p>
            <Subchapter title={<code>src/features/mod.rs</code>}>
              <Code language="rust" path="src/features/mod.rs" checkpoint>{`pub mod list;
pub mod task;
`}</Code>
              <p>A raiz de <code>features</code> passa a declarar <code>task</code> ao lado de <code>list</code>, deixando as duas features acessíveis no projeto.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod domain;
`}</Code>
              <p>A feature de tarefas começa pelo módulo <code>domain</code>. A aplicação e a infraestrutura entram nas aulas seguintes.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/mod.rs</code>}>
              <Code language="rust" path="src/features/task/domain/mod.rs">{`pub mod task;
pub mod task_description;
pub mod task_id;
pub mod task_name;
`}</Code>
              <p>Declare os módulos da entidade <code>Task</code> e dos tipos de ID, nome e descrição.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>TaskId e TaskName protegem as regras da tarefa. TaskDescription valida o comprimento. Uma descrição vazia é um texto válido e continua diferente de uma descrição ausente.</p>
            <Subchapter title={<code>src/features/task/domain/task_id.rs</code>}>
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
`}</Code>
              <p><code>TaskId::new</code> gera um UUID. <code>FromStr</code> permite ler um ID de texto com <code>parse()</code>, e <code>Display</code> permite escrevê-lo novamente com <code>to_string()</code>. Os testes conferem a conversão nos dois sentidos e a rejeição de um UUID inválido.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/task_name.rs</code>}>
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
`}</Code>
              <p><code>TryFrom&lt;String&gt;</code> tira os espaços das pontas, preserva os espaços internos e valida o comprimento em caracteres. Os testes incluem nomes vazios e os limites com texto Unicode.</p>
            </Subchapter>
            <Glossary terms={["newtype", "option", "uuid", "fallible_conversion", "thiserror", "domain_validation", "strings", "result"]} />
          </Chapter>
          <Chapter {...chapters.taskDescription}>
            <p>Com o ID e o nome definidos, modele o texto opcional. Quando a descrição vier preenchida, seu tipo verifica o limite de caracteres.</p>
            <Subchapter title={<code>src/features/task/domain/task_description.rs</code>}>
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
`}</Code>
              <p>A validação mede o comprimento e preserva o texto recebido. Uma string vazia pode estar dentro de Some.</p>
            </Subchapter>
            <Glossary terms={["newtype", "option", "strings", "thiserror", "fallible_conversion", "domain_validation"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com os tipos prontos, agrupe o ID da tarefa, o ID da lista, o nome e a descrição opcional na entidade.</p>
            <Subchapter title={<code>src/features/task/domain/task.rs</code>}>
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
              <p>A entidade guarda seu próprio <code>TaskId</code>, o <code>ListId</code> da lista à qual pertence, o nome e a descrição opcional.</p>
            </Subchapter>
            <Glossary terms={["newtype", "option", "ownership", "tests"]} />
          </Chapter>
          <Chapter {...chapters.prepareDomainTests}>
            <p>Com os tipos e a entidade prontos, declare a suíte que vai conferir as regras do domínio.</p>
            <Code language="bash">{`mkdir -p src/features/task/domain/tests
`}</Code>
            <p>A pasta reúne um arquivo de teste para cada tipo.</p>
            <Subchapter title={<code>src/features/task/domain/mod.rs</code>}>
              <Code language="rust" path="src/features/task/domain/mod.rs" checkpoint>{`pub mod task;
pub mod task_description;
pub mod task_id;
pub mod task_name;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente <code>mod tests;</code> no fim. <code>#[cfg(test)]</code> carrega a suíte ao compilar os testes.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/domain/tests/mod.rs" checkpoint>{`mod task_description;
mod task_id;
mod task_name;
`}</Code>
              <p>Declare os arquivos dos cenários antes de escrevê-los.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testDomain}>
            <p>Com os módulos declarados, teste primeiro o ID e o nome. Esses tipos validam os valores antes de montar a entidade.</p>
            <Subchapter title={<code>src/features/task/domain/tests/task_id.rs</code>}>
              <Code language="rust" path="src/features/task/domain/tests/task_id.rs" checkpoint>{`use crate::features::task::domain::task_id::*;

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
`}</Code>
              <p>Os testes interpretam e formatam um UUID válido e conferem a rejeição de um ID inválido.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/domain/tests/task_name.rs</code>}>
              <Code language="rust" path="src/features/task/domain/tests/task_name.rs" checkpoint>{`use crate::features::task::domain::task_name::*;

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
`}</Code>
              <p>Os testes verificam a normalização do nome, a rejeição de nomes em branco e o limite contado em caracteres Unicode.</p>
            </Subchapter>
            <Glossary terms={["tests", "newtype", "fallible_conversion", "domain_validation", "strings", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.testDescription}>
            <p>Depois de conferir ID e nome, verifique a preservação e os limites da descrição opcional.</p>
            <Subchapter title={<code>src/features/task/domain/tests/task_description.rs</code>}>
              <Code language="rust" path="src/features/task/domain/tests/task_description.rs" checkpoint>{`use crate::features::task::domain::task_description::*;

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
        let description =
            TaskDescription::try_from(text.to_string()).expect("a descrição deveria ser válida");
        assert_eq!(description.as_str(), text);
    }
}

#[test]
fn enforces_unicode_length_without_trimming() {
    let text = "🦀".repeat(TaskDescription::MAX_LENGTH);
    let description = TaskDescription::try_from(text.clone()).expect("o limite deveria ser aceito");
    assert_eq!(description.as_str(), text);
    assert!(matches!(
        TaskDescription::try_from(format!("{text} ")),
        Err(TaskDescriptionError::TooLong)
    ));
}
`}</Code>
              <p>Os cenários conferem formatação, espaços, texto vazio e o limite de caracteres. Uma descrição vazia ainda é texto presente.</p>
            </Subchapter>
            <Glossary terms={["tests", "newtype", "fallible_conversion", "domain_validation", "strings", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 33 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
└── src/
    └── features/
        ├── mod.rs
        └── task/
            ├── domain/
            │   ├── mod.rs
            │   ├── task.rs
            │   ├── task_description.rs
            │   ├── task_id.rs
            │   ├── task_name.rs
            │   └── tests/
            │       ├── mod.rs
            │       ├── task_description.rs
            │       ├── task_id.rs
            │       └── task_name.rs
            └── mod.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Com as regras testadas, revise os tipos da tarefa e como ela se vincula a uma lista.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
