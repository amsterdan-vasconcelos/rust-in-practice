import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Preencher o tipo genérico dos casos de uso",
  "Compartilhar o Database entre repositórios concretos"
]

const chapters = {
  chapter1: { id: "monte-e-teste-os-servicos-de-listas", title: "1. Monte e teste os serviços de listas" },
  chapter2: { id: "confira-esta-versao", title: "2. Confira esta versão" },
  chapter3: { id: "confira-os-arquivos-da-aula", title: "3. Confira os arquivos da aula" },
  chapter4: { id: "confira-sua-compreensao", title: "4. Confira sua compreensão" },
}

export default function ListServicesLesson() {
  const { lesson, total, pagination } = getLessonPage("04-list-services")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout breadcrumbs={breadcrumbs} navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>O contrato, os casos de uso e o adaptador já estão prontos. Agora ListServices escolhe o repositório Turso e entrega um clone a cada caso de uso. O teste chama o serviço e lê a tabela para conferir a gravação.</p>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod repositories;
pub mod services;
`}</Code>
              <p>A infraestrutura passa a expor <code>services</code> ao lado de <code>repositories</code> para que o estado HTTP possa instanciar <code>ListServices</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/services.rs</code>}>
              <Code language="rust" path="src/features/list/infra/services.rs" checkpoint>{`use toasty::Db;

use crate::features::list::{
    app::usecases::{
        create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
        update_list::UpdateList,
    },
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};

pub struct ListServices {
    pub create: CreateList<TursoListRepository>,
    pub get: GetList<TursoListRepository>,
    pub list: ListLists<TursoListRepository>,
    pub update: UpdateList<TursoListRepository>,
    pub delete: DeleteList<TursoListRepository>,
}

impl ListServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoListRepository::new(database);

        Self {
            create: CreateList::new(repository.clone()),
            get: GetList::new(repository.clone()),
            list: ListLists::new(repository.clone()),
            update: UpdateList::new(repository.clone()),
            delete: DeleteList::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::list::{domain::list_name::ListName, infra::services::*},
        infra::database::turso::connection::open_database,
    };
    use toasty::sql;
    #[tokio::test]
    async fn creates_and_persists_a_list_through_services() {
        let database = open_database(":memory:").await.unwrap();
        let mut connection = crate::infra::database::turso::connection::connect(&database)
            .await
            .unwrap();
        let services = ListServices::new(database);
        let list = services
            .create
            .execute(ListName::try_from("Compras".to_owned()).unwrap())
            .await
            .unwrap();
        let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
            .bind(list.id.to_string())
            .exec(&mut connection)
            .await
            .unwrap();
        assert_eq!(rows[0].as_record_unwrap()[0].as_str().unwrap(), "Compras");
    }
}
`}</Code>
              <p><code>ListServices::new</code> cria um repositório Turso e distribui clones do handle entre os casos de uso. O teste cria uma lista pelo serviço e consulta a mesma base para confirmar que o nome validado foi persistido.</p>
            </Subchapter>
            <Glossary terms={["clone", "generics", "trait", "toasty", "memory_db", "tokio", "tests", "unwrap", "sql_parameters"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 38 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>A árvore destaca os arquivos criados ou substituídos nesta aula. Mantenha os demais arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
└── src/
    └── features/
        └── list/
            └── infra/
                ├── mod.rs
                └── services.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
