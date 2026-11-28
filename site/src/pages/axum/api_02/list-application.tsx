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
  "Criar os tipos compartilhados de paginação",
  "Definir o contrato do repositório de listas",
  "Implementar e testar os cinco casos de uso com um repositório em memória",
]

const chapters = {
  sharedModules: { id: "declare-os-modulos-da-aplicacao", title: "1. Prepare o módulo compartilhado" },
  pagination: { id: "modele-a-paginacao", title: "2. Implemente e teste a paginação" },
  repositoryInterface: { id: "defina-o-contrato-do-repositorio", title: "3. Defina a interface do repositório de listas" },
  useCaseModules: { id: "prepare-os-testes-assincronos", title: "4. Prepare os módulos dos casos de uso e seus testes" },
  testRepository: { id: "prepare-o-repositorio-em-memoria", title: "5. Prepare o repositório em memória" },
  createAndGet: { id: "implemente-e-teste-criacao-e-busca", title: "6. Implemente e teste criação e busca" },
  list: { id: "implemente-e-teste-listagem-atualizacao-e-exclusao", title: "7. Implemente e teste a listagem" },
  updateAndDelete: { id: "implemente-e-teste-atualizacao-e-exclusao", title: "8. Implemente e teste atualização e exclusão" },
  verify: { id: "confira-esta-versao", title: "9. Confira esta versão" },
  files: { id: "confira-os-arquivos-da-aula", title: "10. Confira os arquivos da aula" },
  review: { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
}

export default function ListApplicationLesson() {
  const { lesson, total, pagination } = getLessonPage("02-list-application")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout breadcrumbs={breadcrumbs} navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na raiz de <code>lists-and-tasks</code>. Vamos concluir a paginação em <code>shared</code>, definir o contrato em <code>interfaces</code> e então implementar e testar as operações em <code>usecases</code>. Cada bloco identificado por um caminho contém a versão inteira do arquivo para aquela etapa.</p>
          <Chapter {...chapters.sharedModules}>
            <p>A paginação vai servir para listas e tarefas. Comece por <code>shared</code> para que as duas features possam usar os mesmos tipos.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, rode o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/shared
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/shared</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>shared</code> em <code>main.rs</code> e <code>pagination</code> no módulo compartilhado. O <code>pub</code> permite que outros módulos do projeto acessem <code>pagination</code>.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;
mod shared;

fn main() {}
`}</Code>
              <p>O novo <code>mod shared;</code> registra o código comum na raiz. <code>features</code> continua disponível para declarar os módulos de listas e tarefas.</p>
            </Subchapter>
            <Subchapter title={<code>src/shared/mod.rs</code>}>
              <Code language="rust" path="src/shared/mod.rs" checkpoint>{`pub mod pagination;
`}</Code>
              <p>Exponha <code>pagination</code> para que os contratos e os casos de uso de ambas as features possam importar <code>Pagination</code> e <code>Page</code>.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.pagination}>
            <p>Com os módulos declarados, implemente <code>Pagination</code> para validar o limite e guardar o deslocamento. A busca pede um registro a mais que o limite. Se esse item chegar, <code>Page</code> marca <code>has_more</code> e retira o item extra da resposta.</p>
            <Subchapter title={<code>src/shared/pagination.rs</code>}>
              <Code language="rust" path="src/shared/pagination.rs" checkpoint>{`use thiserror::Error;

#[derive(Debug, Clone, Copy)]
pub struct Pagination {
    limit: u32,
    offset: u32,
}

#[derive(Debug, Error)]
#[error("limit deve estar entre 1 e 100")]
pub struct PaginationError;

impl Pagination {
    pub const DEFAULT_LIMIT: u32 = 50;
    pub const MAX_LIMIT: u32 = 100;

    pub fn new(limit: u32, offset: u32) -> Result<Self, PaginationError> {
        if !(1..=Self::MAX_LIMIT).contains(&limit) {
            return Err(PaginationError);
        }
        Ok(Self { limit, offset })
    }

    pub fn limit(self) -> u32 {
        self.limit
    }
    pub fn offset(self) -> u32 {
        self.offset
    }
    pub fn fetch_limit(self) -> u32 {
        self.limit + 1
    }
}

impl Default for Pagination {
    fn default() -> Self {
        Self {
            limit: Self::DEFAULT_LIMIT,
            offset: 0,
        }
    }
}

#[derive(Debug)]
pub struct Page<T> {
    pub items: Vec<T>,
    pub pagination: Pagination,
    pub has_more: bool,
}

impl<T> Page<T> {
    pub fn from_fetched(mut items: Vec<T>, pagination: Pagination) -> Self {
        let has_more = items.len() > pagination.limit() as usize;
        items.truncate(pagination.limit() as usize);
        Self {
            items,
            pagination,
            has_more,
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::shared::pagination::*;

    #[test]
    fn rejects_limits_outside_supported_range() {
        for limit in [0, 101, u32::MAX] {
            assert!(
                Pagination::new(limit, 0).is_err(),
                "limite inválido aceito: {limit}"
            );
        }
    }

    #[test]
    fn accepts_boundary_limits_and_preserves_maximum_offset() {
        for limit in [1, 50, 100] {
            let pagination =
                Pagination::new(limit, u32::MAX).expect("a paginação deveria ser válida");
            assert_eq!(pagination.limit(), limit);
            assert_eq!(pagination.fetch_limit(), limit + 1);
            assert_eq!(pagination.offset(), u32::MAX);
        }
    }

    #[test]
    fn defaults_to_fifty_items_starting_at_zero() {
        let pagination = Pagination::default();
        assert_eq!(pagination.limit(), 50);
        assert_eq!(pagination.offset(), 0);
        assert_eq!(pagination.fetch_limit(), 51);
    }

    #[test]
    fn extra_record_marks_next_page_and_is_removed_from_items() {
        let pagination = Pagination::new(2, 3).unwrap();
        let page = Page::from_fetched(vec![10, 20, 30], pagination);
        assert_eq!(page.items, [10, 20]);
        assert!(page.has_more);
        assert_eq!(page.pagination.limit(), 2);
        assert_eq!(page.pagination.offset(), 3);
    }

    #[test]
    fn empty_partial_and_exact_pages_have_no_next_page() {
        let pagination = Pagination::new(2, 3).unwrap();
        for items in [vec![], vec![10], vec![10, 20]] {
            let page = Page::from_fetched(items.clone(), pagination);
            assert_eq!(page.items, items);
            assert!(
                !page.has_more,
                "não deveria haver próxima página: {items:?}"
            );
            assert_eq!(page.pagination.limit(), 2);
            assert_eq!(page.pagination.offset(), 3);
        }
    }
}
`}</Code>
              <p>O cálculo do limite de busca pertence à aplicação. O teste do helper consegue verificar has_more sem receber uma requisição HTTP.</p>
            </Subchapter>
            <Subchapter title="Rode os testes da paginação">
              <p>Na raiz do projeto, filtre os testes pelo módulo. O resultado esperado é de 5 testes de paginação aprovados.</p>
              <Code language="bash">{`cargo test shared::pagination::tests
`}</Code>
            </Subchapter>
            <Glossary terms={["pagination", "generics", "vec", "domain_validation", "thiserror", "result", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.repositoryInterface}>
            <p>Com a paginação pronta, defina o que a aplicação precisa do repositório de listas. O contrato usa <code>Pagination</code> para informar quantos registros buscar e quantos pular.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz do projeto, crie <code>interfaces</code>. A opção <code>-p</code> também cria a pasta <code>app</code>.</p>
              <Code language="bash">{`mkdir -p src/features/list/app/interfaces
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/app/interfaces</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare os módulos do pai até o arquivo do contrato. Por enquanto, <code>app/mod.rs</code> declara apenas <code>interfaces</code>.</p>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
`}</Code>
              <p>O novo módulo <code>app</code> reúne a camada de aplicação ao lado do domínio já construído.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/mod.rs</code>}>
              <Code language="rust" path="src/features/list/app/mod.rs">{`pub mod interfaces;
`}</Code>
              <p>Nesta versão, <code>interfaces</code> é a única parte da aplicação registrada. É onde o contrato do repositório será declarado.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/interfaces/mod.rs</code>}>
              <Code language="rust" path="src/features/list/app/interfaces/mod.rs" checkpoint>{`pub mod list_repository;
`}</Code>
              <p>A declaração torna a trait <code>ListRepository</code> acessível aos casos de uso e aos adaptadores.</p>
            </Subchapter>
            <p>Implemente o contrato com as cinco operações. <code>Result</code> separa a falha de persistência da resposta da operação. Na busca por ID, <code>Option</code> indica se a lista foi encontrada.</p>
            <Subchapter title={<code>src/features/list/app/interfaces/list_repository.rs</code>}>
              <Code language="rust" path="src/features/list/app/interfaces/list_repository.rs" checkpoint>{`use crate::{
    features::list::domain::{list::List, list_id::ListId, list_name::ListName},
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListRepositoryError {
    #[error("o repositório de listas está temporariamente ocupado")]
    Busy,

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation,

    #[error("não foi possível acessar o repositório de listas")]
    Persistence,
}

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateListOutcome {
    Updated,
    NotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteListOutcome {
    Deleted,
    NotFound,
}

pub trait ListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError>;

    /// Retorna até limit + 1 registros para detectar a existência de outra página.
    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError>;

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError>;

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError>;

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError>;
}
`}</Code>
              <p>Na atualização e na exclusão, NotFound representa uma operação válida sobre um ID ausente. Um erro de acesso ao banco segue por Err.</p>
            </Subchapter>
            <Glossary terms={["modules", "trait", "option", "result", "enum_match", "async", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.useCaseModules}>
            <p>Com o contrato pronto, prepare os casos de uso que vão chamá-lo. Os testes vão chamar métodos assíncronos, então declare Tokio como dependência de desenvolvimento.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
thiserror = "2"
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
`}</Code>
              <p>A feature <code>macros</code> do Tokio libera <code>#[tokio::test]</code>, que inicia um runtime para executar a função assíncrona. A feature <code>rt-multi-thread</code> habilita o runtime com múltiplas threads. Nesta aula, os testes usam o padrão de <code>#[tokio::test]</code>, com uma thread. A feature <code>v4</code> do <code>uuid</code> continua habilitada para gerar IDs aleatórios.</p>
            </Subchapter>
            <Subchapter title="Crie a pasta">
              <p>Na raiz do projeto, crie a pasta dos casos de uso.</p>
              <Code language="bash">{`mkdir -p src/features/list/app/usecases
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/app/usecases</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Agora substitua <code>app/mod.rs</code> pela versão que declara <code>interfaces</code> e <code>usecases</code>. No <code>mod.rs</code> de <code>usecases</code>, declare as operações e registre o repositório de apoio com <code>#[cfg(test)]</code>, para que ele seja compilado só nos testes.</p>
            <Subchapter title={<code>src/features/list/app/mod.rs</code>}>
              <Code language="rust" path="src/features/list/app/mod.rs" checkpoint>{`pub mod interfaces;
pub mod usecases;
`}</Code>
              <p>Esta versão mantém <code>interfaces</code> e expõe <code>usecases</code> para que a infraestrutura possa montar os serviços mais adiante.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/mod.rs" checkpoint>{`pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod update_list;

#[cfg(test)]
mod test_repository;
`}</Code>
              <p>Os cinco casos de uso são públicos. <code>test_repository</code> fornece as implementações de apoio e só é compilado com <code>#[cfg(test)]</code>.</p>
            </Subchapter>
            <Glossary terms={["modules", "cargo_features", "tokio", "async", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters.testRepository}>
            <p>Os casos de uso receberão uma implementação de ListRepository. Monte uma versão em memória para testar o fluxo com dados controlados e uma versão que simula falhas.</p>
            <Subchapter title={<code>src/features/list/app/usecases/test_repository.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/test_repository.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::pagination::Pagination,
};
use std::sync::Mutex;

#[derive(Default)]
pub struct InMemoryListRepository {
    pub lists: Mutex<Vec<List>>,
}

impl ListRepository for InMemoryListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");

        lists.push(list.clone());

        Ok(())
    }

    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let mut sorted: Vec<_> = lists.iter().collect();
        sorted.sort_by(|left, right| {
            (left.name.as_str(), left.id.to_string())
                .cmp(&(right.name.as_str(), right.id.to_string()))
        });
        Ok(sorted
            .into_iter()
            .skip(pagination.offset() as usize)
            .take(pagination.fetch_limit() as usize)
            .cloned()
            .collect())
    }

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        Ok(lists.iter().find(|list| list.id == id).cloned())
    }

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let Some(list) = lists.iter_mut().find(|list| list.id == id) else {
            return Ok(UpdateListOutcome::NotFound);
        };
        list.name = name.clone();
        Ok(UpdateListOutcome::Updated)
    }

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let Some(index) = lists.iter().position(|list| list.id == id) else {
            return Ok(DeleteListOutcome::NotFound);
        };
        lists.remove(index);
        Ok(DeleteListOutcome::Deleted)
    }
}

pub struct FailingListRepository;

impl ListRepository for FailingListRepository {
    async fn find_all(&self, _: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn find_by_id(&self, _: ListId) -> Result<Option<List>, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn update_name(
        &self,
        _: ListId,
        _: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn delete(&self, _: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn save(&self, _list: &List) -> Result<(), ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Glossary terms={["test_double", "mutex", "clone", "unwrap", "vec", "iterators", "sort_keys", "pagination", "let_else"]} />
          </Chapter>
          <Chapter {...chapters.createAndGet}>
            <p>Com os repositórios de teste prontos, escreva os primeiros casos de uso. A criação recebe um nome já validado e gera o ID. A busca passa o ID ao repositório e propaga a resposta. Os testes acompanham cada implementação no mesmo arquivo.</p>
            <Subchapter title={<code>src/features/list/app/usecases/create_list.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/create_list.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
};

pub struct CreateList<R> {
    repository: R,
}

impl<R: ListRepository> CreateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, name: ListName) -> Result<List, ListRepositoryError> {
        let list = List {
            id: ListId::new(),
            name,
        };

        self.repository.save(&list).await?;

        Ok(list)
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::app::usecases::{
        create_list::*,
        test_repository::{FailingListRepository, InMemoryListRepository},
    };

    #[tokio::test]
    async fn creates_a_list_with_a_valid_name() {
        let repository = InMemoryListRepository::default();
        let usecase = CreateList::new(repository);

        let list = usecase
            .execute(
                ListName::try_from("  Compras  ".to_string())
                    .expect("o nome de teste deveria ser válido"),
            )
            .await
            .expect("a criação da lista deveria funcionar");

        assert_eq!(list.name.as_str(), "Compras");

        let saved_lists = usecase
            .repository
            .lists
            .lock()
            .expect("a trava do repositório de teste deveria estar disponível");

        assert_eq!(saved_lists.len(), 1);
        assert_eq!(saved_lists[0].id, list.id);
        assert_eq!(saved_lists[0].name, list.name);
    }

    #[tokio::test]
    async fn propagates_repository_failure() {
        let usecase = CreateList::new(FailingListRepository);

        let result = usecase
            .execute(
                ListName::try_from("Compras".to_string())
                    .expect("o nome de teste deveria ser válido"),
            )
            .await;

        assert!(matches!(result, Err(ListRepositoryError::Persistence)));
    }
}
`}</Code>
              <p>O caso de uso recebe um ListName já validado. Ele cria uma identidade nova antes de chamar save. O teste pode observar o que foi guardado sem abrir o banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/get_list.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/get_list.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId},
};

pub struct GetList<R> {
    repository: R,
}

impl<R: ListRepository> GetList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        self.repository.find_by_id(id).await
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::{
        app::usecases::{
            get_list::*,
            test_repository::{FailingListRepository, InMemoryListRepository},
        },
        domain::list_name::ListName,
    };

    #[tokio::test]
    async fn returns_existing_list() {
        let repository = InMemoryListRepository::default();
        let list = List {
            id: ListId::new(),
            name: ListName::try_from("Compras".to_string())
                .expect("o nome de teste deveria ser válido"),
        };
        repository
            .save(&list)
            .await
            .expect("a preparação deveria salvar a lista");
        let usecase = GetList::new(repository);
        let found = usecase
            .execute(list.id)
            .await
            .expect("a busca deveria funcionar")
            .expect("a lista salva deveria existir");
        assert_eq!(found.id, list.id);
        assert_eq!(found.name, list.name);
    }
    #[tokio::test]
    async fn returns_none_for_missing_id() {
        let usecase = GetList::new(InMemoryListRepository::default());
        assert!(
            usecase
                .execute(ListId::new())
                .await
                .expect("a busca por ID inexistente deveria funcionar")
                .is_none()
        );
    }
    #[tokio::test]
    async fn propagates_repository_failure() {
        let result = GetList::new(FailingListRepository)
            .execute(ListId::new())
            .await;
        assert!(matches!(result, Err(ListRepositoryError::Persistence)));
    }
}
`}</Code>
              <p>O caso de uso repassa o ID ao repositório. A consulta pode retornar None quando nenhum registro corresponde ao ID.</p>
            </Subchapter>
            <Glossary terms={["generics", "uuid", "trait", "option", "result", "async", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.list}>
            <p>Depois da criação e da busca por ID, use os tipos de <code>shared</code> para buscar uma página de listas. O caso de uso passa <code>Pagination</code> ao repositório e usa <code>Page::from_fetched</code> para montar a resposta.</p>
            <Subchapter title={<code>src/features/list/app/usecases/list_lists.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/list_lists.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::list::List,
    },
    shared::pagination::{Page, Pagination},
};

pub struct ListLists<R> {
    repository: R,
}

impl<R: ListRepository> ListLists<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, pagination: Pagination) -> Result<Page<List>, ListRepositoryError> {
        Ok(Page::from_fetched(
            self.repository.find_all(pagination).await?,
            pagination,
        ))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::{
        app::usecases::{
            list_lists::*,
            test_repository::{FailingListRepository, InMemoryListRepository},
        },
        domain::{list_id::ListId, list_name::ListName},
    };

    #[tokio::test]
    async fn returns_saved_lists() {
        let repository = InMemoryListRepository::default();
        let usecase = ListLists::new(repository);
        let list = List {
            id: ListId::new(),
            name: ListName::try_from("Escola".to_string())
                .expect("o nome de teste deveria ser válido"),
        };
        usecase
            .repository
            .save(&list)
            .await
            .expect("a preparação deveria salvar a lista");
        let lists = usecase
            .execute(Default::default())
            .await
            .expect("a listagem deveria funcionar");
        assert_eq!(lists.items.len(), 1);
        assert_eq!(lists.items[0].id, list.id);
    }
    #[tokio::test]
    async fn returns_empty_when_no_lists_exist() {
        let usecase = ListLists::new(InMemoryListRepository::default());
        assert!(
            usecase
                .execute(Default::default())
                .await
                .expect("a consulta do repositório vazio deveria funcionar")
                .items
                .is_empty()
        );
    }
    #[tokio::test]
    async fn propagates_repository_failure() {
        let result = ListLists::new(FailingListRepository)
            .execute(Pagination::default())
            .await;
        assert!(matches!(result, Err(ListRepositoryError::Persistence)));
    }

    #[tokio::test]
    async fn applies_offset_and_detects_next_page() {
        let repository = InMemoryListRepository::default();
        let mut ids = Vec::new();
        for name in ["A", "B", "C"] {
            let list = List {
                id: ListId::new(),
                name: ListName::try_from(name.to_string()).unwrap(),
            };
            repository.save(&list).await.unwrap();
            ids.push(list.id);
        }
        let page = ListLists::new(repository)
            .execute(Pagination::new(1, 1).unwrap())
            .await
            .unwrap();
        assert_eq!(page.items.len(), 1);
        assert_eq!(page.items[0].id, ids[1]);
        assert!(page.has_more);
        assert_eq!(page.pagination.limit(), 1);
        assert_eq!(page.pagination.offset(), 1);
    }
}
`}</Code>
              <p><code>ListLists</code> passa a paginação ao repositório e entrega os registros a <code>Page::from_fetched</code>. O teste com deslocamento verifica se o primeiro item foi pulado e se o registro extra marca <code>has_more</code>.</p>
            </Subchapter>
            <Glossary terms={["pagination", "generics", "vec", "option", "result", "question_mark", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.updateAndDelete}>
            <p>Com a listagem pronta, implemente as operações que modificam uma lista existente. A atualização troca o nome e mantém o ID. A exclusão devolve <code>Deleted</code> ou <code>NotFound</code>, conforme o contrato. Os testes usam os repositórios de apoio do capítulo 5.</p>
            <Subchapter title={<code>src/features/list/app/usecases/update_list.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/update_list.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
};

pub struct UpdateList<R> {
    repository: R,
}

impl<R: ListRepository> UpdateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: ListId,
        name: ListName,
    ) -> Result<Option<List>, ListRepositoryError> {
        match self.repository.update_name(id, &name).await? {
            UpdateListOutcome::Updated => Ok(Some(List { id, name })),
            UpdateListOutcome::NotFound => Ok(None),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::app::usecases::{
        test_repository::{FailingListRepository, InMemoryListRepository},
        update_list::*,
    };

    #[tokio::test]
    async fn updates_existing_list_name() {
        let repository = InMemoryListRepository::default();
        let list = List {
            id: ListId::new(),
            name: ListName::try_from("Compras".to_string())
                .expect("o nome inicial deveria ser válido"),
        };
        repository
            .save(&list)
            .await
            .expect("a preparação deveria salvar a lista");
        let usecase = UpdateList::new(repository);
        let updated = usecase
            .execute(
                list.id,
                ListName::try_from("  Escola  ".to_string())
                    .expect("o novo nome deveria ser válido"),
            )
            .await
            .expect("a atualização deveria funcionar")
            .expect("a lista a atualizar deveria existir");
        assert_eq!(updated.name.as_str(), "Escola");
        let saved = usecase
            .repository
            .find_by_id(list.id)
            .await
            .expect("a consulta da lista atualizada deveria funcionar")
            .expect("a lista atualizada deveria existir");
        assert_eq!(saved.name, updated.name);
    }

    #[tokio::test]
    async fn returns_none_for_missing_id() {
        let usecase = UpdateList::new(InMemoryListRepository::default());
        let name =
            ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
        assert!(
            usecase
                .execute(ListId::new(), name)
                .await
                .expect("a atualização de ID inexistente deveria retornar sem erro")
                .is_none()
        );
    }
    #[tokio::test]
    async fn propagates_repository_failure() {
        let result = UpdateList::new(FailingListRepository)
            .execute(
                ListId::new(),
                ListName::try_from("Escola".to_string()).unwrap(),
            )
            .await;
        assert!(matches!(result, Err(ListRepositoryError::Persistence)));
    }
}
`}</Code>
              <p><code>UpdateList</code> devolve a lista com o mesmo ID e o novo nome após <code>Updated</code>. Se o repositório devolver <code>NotFound</code>, o caso de uso entrega <code>None</code>. Os testes cobrem essas duas saídas e a falha de persistência.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/delete_list.rs</code>}>
              <Code language="rust" path="src/features/list/app/usecases/delete_list.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository, ListRepositoryError},
    domain::list_id::ListId,
};

pub struct DeleteList<R> {
    repository: R,
}

impl<R: ListRepository> DeleteList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        self.repository.delete(id).await
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::{
        app::usecases::{
            delete_list::*,
            test_repository::{FailingListRepository, InMemoryListRepository},
        },
        domain::{list::List, list_name::ListName},
    };

    #[tokio::test]
    async fn deletes_existing_list() {
        let repository = InMemoryListRepository::default();
        let list = List {
            id: ListId::new(),
            name: ListName::try_from("Compras".to_string())
                .expect("o nome de teste deveria ser válido"),
        };
        repository
            .save(&list)
            .await
            .expect("a preparação deveria salvar a lista");
        let usecase = DeleteList::new(repository);
        assert_eq!(
            usecase
                .execute(list.id)
                .await
                .expect("a exclusão deveria funcionar"),
            DeleteListOutcome::Deleted
        );
        assert!(
            usecase
                .repository
                .find_by_id(list.id)
                .await
                .expect("a consulta após a exclusão deveria funcionar")
                .is_none()
        );
    }
    #[tokio::test]
    async fn returns_not_found_for_missing_id() {
        let usecase = DeleteList::new(InMemoryListRepository::default());
        assert_eq!(
            usecase
                .execute(ListId::new())
                .await
                .expect("a exclusão de ID inexistente deveria retornar sem erro"),
            DeleteListOutcome::NotFound
        );
    }
    #[tokio::test]
    async fn propagates_repository_failure() {
        let result = DeleteList::new(FailingListRepository)
            .execute(ListId::new())
            .await;
        assert!(matches!(result, Err(ListRepositoryError::Persistence)));
    }
}
`}</Code>
              <p><code>DeleteList</code> repassa o ID e devolve o resultado do repositório. Os testes conferem a remoção, o retorno <code>NotFound</code> para um ID ausente e a propagação de um erro técnico.</p>
            </Subchapter>
            <Glossary terms={["generics", "trait", "enum_match", "result", "async", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.verify}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 25 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.files}>
            <p>A árvore destaca os arquivos criados ou substituídos nesta aula. Mantenha os demais arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
├── Cargo.toml
└── src/
    ├── features/
    │   └── list/
    │       ├── app/
    │       │   ├── interfaces/
    │       │   │   ├── list_repository.rs
    │       │   │   └── mod.rs
    │       │   ├── mod.rs
    │       │   └── usecases/
    │       │       ├── create_list.rs
    │       │       ├── delete_list.rs
    │       │       ├── get_list.rs
    │       │       ├── list_lists.rs
    │       │       ├── mod.rs
    │       │       ├── test_repository.rs
    │       │       └── update_list.rs
    │       └── mod.rs
    ├── main.rs
    └── shared/
        ├── mod.rs
        └── pagination.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
