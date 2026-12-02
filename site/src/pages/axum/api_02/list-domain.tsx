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
  "Usar newtypes com campos internos privados",
  "Validar nomes antes de construir entidades",
  "Ler FromStr, Display e erros tipados"
]

const chapters = {
  chapter1: { id: "instale-as-dependencias-do-dominio", title: "1. Declare as dependências do domínio" },
  chapter2: { id: "declare-os-modulos-da-feature", title: "2. Declare os módulos da feature" },
  chapter3: { id: "crie-os-tipos-do-id-e-do-nome", title: "3. Crie os tipos do ID e do nome" },
  chapter4: { id: "monte-a-entidade-list", title: "4. Monte a entidade List" },
  prepareDomainTests: { id: "declare-os-testes-do-dominio", title: "5. Declare os testes do domínio" },
  testDomain: { id: "teste-id-e-nome", title: "6. Teste ID e nome" },
  chapter5: { id: "confira-esta-versao", title: "7. Confira esta versão" },
  chapter6: { id: "confira-os-arquivos-da-aula", title: "8. Confira os arquivos da aula" },
  chapter7: { id: "confira-sua-compreensao", title: "9. Confira sua compreensão" },
}

export default function ListDomainLesson() {
  const { lesson, total, pagination } = getLessonPage("01-list-domain")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>O domínio de listas precisa gerar IDs e representar erros de validação. Em Rust, é comum declarar as bibliotecas que o projeto usa na seção <code>[dependencies]</code> do <code>Cargo.toml</code>. Salve o arquivo completo abaixo.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
thiserror = "2"
uuid = { version = "1", features = ["v4"] }
`}</Code>
              <ul>
                <li><code>thiserror = "2"</code> pede uma versão compatível com a série 2. Vamos usar <code>#[derive(thiserror::Error)]</code> e <code>#[error(...)]</code> nos erros de domínio para implementar <code>Error</code> e definir suas mensagens de <code>Display</code>.</li>
                <li><code>uuid</code> usa a série 1. A opção <code>features = ["v4"]</code> habilita a geração dos UUIDs v4 que vamos usar como IDs das listas.</li>
              </ul>
              <p>Quando você rodar <code>cargo test</code> no fim da aula, o Cargo resolve as versões compatíveis, baixa o que ainda não estiver no cache e compila o projeto com as dependências. Comandos como <code>cargo build</code> e <code>cargo run</code> também preparam as dependências quando necessário. O <code>Cargo.lock</code> registra as versões exatas resolvidas para que o Cargo possa reutilizá-las nas próximas execuções.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "thiserror", "uuid"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>Comece na raiz da crate e vá até o domínio da lista. Cada mod registra um arquivo ou uma pasta na árvore lógica de Rust.</p>
            <p>Na raiz de lists-and-tasks, crie as pastas usadas neste capítulo.</p>
            <Code language="bash">{`mkdir -p src/features/list/domain
`}</Code>
            <p><code>mkdir -p</code> prepara <code>src/features/list/domain</code> e cria as pastas pais que estiverem faltando.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;

fn main() {}
`}</Code>
              <p>A declaração <code>mod features;</code> liga a raiz do programa à pasta <code>features</code>. A função <code>main</code> fica vazia enquanto construímos o domínio.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/mod.rs</code>}>
              <Code language="rust" path="src/features/mod.rs" checkpoint>{`pub mod list;
`}</Code>
              <p>Declare <code>list</code> como módulo público para dar acesso à feature a partir do restante do projeto.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod domain;
`}</Code>
              <p>Exponha o módulo <code>domain</code> da feature para que os casos de uso possam importar seus tipos nas próximas aulas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/mod.rs</code>}>
              <Code language="rust" path="src/features/list/domain/mod.rs">{`pub mod list;
pub mod list_id;
pub mod list_name;
`}</Code>
              <p>Declare os três arquivos que formam o domínio de listas. <code>list</code> contém a entidade e os outros dois módulos contêm os tipos dos seus campos.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Vamos criar tipos próprios para o ID e o nome de uma lista. <strong>Newtype</strong> é um padrão de modelagem em Rust. Usamos uma <em>struct de tupla</em> com um único campo para envolver um tipo existente. Em <code>struct ListId(Uuid)</code>, os parênteses declaram o campo, que pode ser lido como <code>self.0</code> dentro de uma implementação do tipo. <a href="https://doc.rust-lang.org/book/ch20-04-advanced-types.html#type-safety-and-abstraction-with-the-newtype-pattern">Padrão newtype no Rust Book</a>.</p>
            <p>Uma função que recebe <code>ListId</code> exige esse tipo. Passar um <code>Uuid</code> diretamente gera um erro de compilação. Já um alias como <code>type ListName = String;</code> dá outro nome ao mesmo tipo e ainda permite passar qualquer <code>String</code>.</p>
            <p>Em <code>pub struct ListName(String)</code>, <code>pub</code> torna o tipo acessível, e o campo entre parênteses continua privado. Fora do módulo, você cria o valor com <code>ListName::try_from(...)</code>. A conversão remove os espaços nas pontas e aceita de 1 a 100 caracteres. Para <code>ListId</code>, você pode gerar um UUID novo ou interpretar um ID recebido em texto.</p>
            <Subchapter title={<code>src/features/list/domain/list_id.rs</code>}>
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
`}</Code>
              <p>FromStr permite escrever value.parse::&lt;ListId&gt;(). Display permite apresentar o mesmo ID em texto. O Uuid continua dentro do newtype.</p>
              <p>O atributo <code>derive</code> gera as implementações que o ID precisa. <code>Debug</code> permite inspecioná-lo com <code>format!("&#123;id:?&#125;")</code>. <code>Clone</code> permite chamar <code>id.clone()</code>, e <code>Copy</code> permite escrever <code>let outro = id;</code> e continuar usando <code>id</code>. <code>PartialEq</code> disponibiliza <code>id == outro</code>. <code>Eq</code> indica que a igualdade é total para o tipo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/list_name.rs</code>}>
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
`}</Code>
              <p>TryFrom&lt;String&gt; só constrói ListName se a validação passar. chars().count() conta valores Unicode após trim, em vez de contar os bytes da string.</p>
            </Subchapter>
            <Glossary terms={["newtype", "uuid", "fallible_conversion", "thiserror", "result", "domain_validation", "strings", "debug", "clone"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com os dois tipos disponíveis, monte a lista com seu ID e um nome validado. A entidade recebe os valores já tipados.</p>
            <Subchapter title={<code>src/features/list/domain/list.rs</code>}>
              <Code language="rust" path="src/features/list/domain/list.rs" checkpoint>{`use crate::features::list::domain::{list_id::ListId, list_name::ListName};

#[derive(Debug, Clone)]
pub struct List {
    pub id: ListId,
    pub name: ListName,
}
`}</Code>
              <p>A entidade junta um <code>ListId</code> e um <code>ListName</code>. Quando uma <code>List</code> é construída, cada campo já tem o tipo que representa seu valor no domínio.</p>
            </Subchapter>
            <Glossary terms={["newtype", "domain_validation", "ownership"]} />
          </Chapter>
          <Chapter {...chapters.prepareDomainTests}>
            <p>Com os tipos e a entidade prontos, declare a suíte que vai conferir as regras do domínio.</p>
            <Code language="bash">{`mkdir -p src/features/list/domain/tests
`}</Code>
            <p>A pasta reúne um arquivo de teste para cada tipo.</p>
            <Subchapter title={<code>src/features/list/domain/mod.rs</code>}>
              <Code language="rust" path="src/features/list/domain/mod.rs" checkpoint>{`pub mod list;
pub mod list_id;
pub mod list_name;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente <code>mod tests;</code> no fim. <code>#[cfg(test)]</code> carrega a suíte ao compilar os testes.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/list/domain/tests/mod.rs" checkpoint>{`mod list_id;
mod list_name;
`}</Code>
              <p>Declare os arquivos dos cenários antes de escrevê-los.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testDomain}>
            <p>Com os módulos declarados, teste primeiro o ID e o nome. Esses tipos validam os valores antes de montar a entidade.</p>
            <Subchapter title={<code>src/features/list/domain/tests/list_id.rs</code>}>
              <Code language="rust" path="src/features/list/domain/tests/list_id.rs" checkpoint>{`use crate::features::list::domain::list_id::*;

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
`}</Code>
              <p>Os testes conferem que um UUID válido mantém sua identidade no caminho de ida e volta e que um texto inválido produz erro.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/domain/tests/list_name.rs</code>}>
              <Code language="rust" path="src/features/list/domain/tests/list_name.rs" checkpoint>{`use crate::features::list::domain::list_name::*;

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
`}</Code>
              <p>Os cenários conferem o corte de espaços nas pontas, a rejeição de nomes vazios e a contagem de caracteres Unicode.</p>
            </Subchapter>
            <Glossary terms={["tests", "newtype", "fallible_conversion", "domain_validation", "strings", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 5 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── features/
    │   ├── list/
    │   │   ├── domain/
    │   │   │   ├── list.rs
    │   │   │   ├── list_id.rs
    │   │   │   ├── list_name.rs
    │   │   │   ├── mod.rs
    │   │   │   └── tests/
    │   │   │       ├── list_id.rs
    │   │   │       ├── list_name.rs
    │   │   │       └── mod.rs
    │   │   └── mod.rs
    │   └── mod.rs
    └── main.rs
`}</Code>
            <Glossary terms={["modules", "cargo_artifacts"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Com o domínio testado, revise o papel dos newtypes e a validação do nome.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
