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
  "Compartilhar as regras de paginação",
  "Implementar casos de uso com UserId"
]

const chapters = {
  sharedDirectory: { id: "crie-os-caminhos-desta-etapa", title: "1. Crie a pasta compartilhada" },
  sharedModules: { id: "declare-os-modulos", title: "2. Declare os módulos compartilhados" },
  sharedFiles: { id: "prepare-a-paginacao-compartilhada", title: "3. Implemente a paginação e o apoio de teste" },
  contractModules: { id: "prepare-os-modulos-do-contrato", title: "4. Prepare a pasta e os módulos do contrato" },
  contract: { id: "declare-o-contrato-com-proprietario", title: "5. Declare o contrato com proprietário" },
  usecaseModules: { id: "declare-os-modulos-dos-casos-de-uso", title: "6. Prepare a pasta e os módulos dos casos de uso" },
  usecases: { id: "implemente-os-casos-de-uso", title: "7. Implemente os casos de uso" },
  testRepository: { id: "prepare-o-repositorio-em-memoria", title: "8. Prepare o repositório em memória" },
  readTests: { id: "teste-criacao-e-consultas", title: "9. Teste criação e consultas" },
  writeTests: { id: "teste-atualizacao-e-exclusao", title: "10. Teste atualização e exclusão" },
  verify: { id: "confira-a-etapa-antes-de-continuar", title: "11. Confira a etapa antes de continuar" },
  files: { id: "confira-os-arquivos-desta-aula", title: "12. Confira os arquivos desta aula" },
  review: { id: "confira-sua-compreensao", title: "13. Confira sua compreensão" },
} as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("list-application")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Receber o UUID de uma lista diz qual recurso a pessoa quer. Ainda precisamos saber qual conta está pedindo a operação. Vamos exigir os dois dados nos casos de uso e levar a identidade até o repositório.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Onde o proprietário entra nas operações</p>
            <ol class="grid gap-1">
              <li>Prepare a paginação compartilhada.</li>
              <li>Passe o dono ao contrato do repositório.</li>
              <li>Confira criação, leitura e escrita com dados em memória.</li>
            </ol>
          </Card>
          <Chapter {...chapters.sharedDirectory}>
            <p>A paginação e o ID de teste vão servir a mais de uma feature. Na pasta do projeto, comece pelo diretório compartilhado.</p>
            <Code language="bash">{`mkdir -p src/shared
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters.sharedModules}>
            <p>A pasta está pronta. Declare <code>shared</code> no ponto de entrada e depois registre seus dois módulos.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <p>O arquivo liga a raiz do binário aos módulos que o Cargo precisa carregar. Confira o que é declarado e o que roda quando o processo entra em <code>main</code>.</p>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;
mod shared;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>A declaração na raiz faz o compilador procurar os módulos novos. O programa ainda imprime a mensagem inicial enquanto montamos as camadas. É esperado que o compilador avise sobre código sem chamadores enquanto o router estiver incompleto.</p>
            </Subchapter>
            <Subchapter title={<code>src/shared/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>pagination</code>, <code>test_support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/shared/mod.rs" checkpoint>{`pub mod pagination;

#[cfg(test)]
pub mod test_support;
`}</Code>
              <p>As operações importam <code>pagination</code> pelo módulo <code>shared</code>. O <code>#[cfg(test)]</code> faz o Cargo incluir <code>test_support</code> só ao compilar os testes.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters.sharedFiles}>
            <p>Preencha <code>shared</code> por completo. Primeiro, concentre as regras de limite e deslocamento usadas por listas e tarefas. Depois, prepare o UUID que os testes vão usar como identidade de uma conta.</p>
            <Subchapter title={<code>src/shared/pagination.rs</code>}>
              <p>Listas e tarefas precisam aplicar a mesma regra de limite e deslocamento. Centralize a validação e a descoberta de uma próxima página.</p>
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
    fn validates_limit_and_preserves_offset() {
        for limit in [0, 101, u32::MAX] {
            assert!(Pagination::new(limit, 0).is_err());
        }
        for limit in [1, 50, 100] {
            let pagination =
                Pagination::new(limit, u32::MAX).expect("a paginação deveria ser válida");
            assert_eq!(pagination.limit(), limit);
            assert_eq!(pagination.fetch_limit(), limit + 1);
            assert_eq!(pagination.offset(), u32::MAX);
        }
    }

    #[test]
    fn extra_record_is_used_only_to_detect_next_page() {
        let pagination = Pagination::new(2, 3).expect("a paginação deveria ser válida");
        let page = Page::from_fetched(vec![10, 20, 30], pagination);
        assert_eq!(page.items, [10, 20]);
        assert!(page.has_more);
        assert_eq!(page.pagination.offset(), 3);
        for items in [vec![], vec![10], vec![10, 20]] {
            let page = Page::from_fetched(items.clone(), pagination);
            assert_eq!(page.items, items);
            assert!(!page.has_more);
        }
    }
}
`}</Code>
              <p>Pagination centraliza limit e offset. fetch_limit pede um item a mais do que o limite. Page::from_fetched remove o item extra e marca has_more quando há uma página seguinte.</p>
            </Subchapter>
            <CodeExample language="rust" title="Por que buscar um item a mais">{`let pagination = Pagination::new(2, 0).unwrap();
assert_eq!(pagination.fetch_limit(), 3);

let page = Page::from_fetched(vec!["A", "B", "C"], pagination);
assert_eq!(page.items, ["A", "B"]);
assert!(page.has_more);
`}</CodeExample>
            <p>O terceiro item prova que existe outra página. Ele é retirado do resultado devolvido, que continua respeitando o limite pedido.</p>
            <Subchapter title={<code>src/shared/test_support.rs</code>}>
              <p>Vários testes precisam se referir à mesma identidade. Coloque o ID de exemplo em um apoio compartilhado, compilado para testes.</p>
              <Code language="rust" path="src/shared/test_support.rs" checkpoint>{`use crate::features::user::domain::user_id::UserId;

pub const TEST_USER_ID: &str = "b868e006-a5d7-491b-b9cd-db47661d6e62";

pub fn test_user_id() -> UserId {
    TEST_USER_ID
        .parse()
        .expect("o ID de teste deveria ser válido")
}
`}</Code>
              <p>Use <code>test_user_id()</code> para passar a identidade de uma conta aos casos de uso. A constante guarda o mesmo UUID em texto para os testes que vão gravá-lo no SQLite ou montar os dados de um token.</p>
            </Subchapter>
            <Glossary terms={["pagination", "newtype", "tests", "uuid", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters.contractModules}>
            <p>Com a paginação e o apoio aos testes prontos, entre na feature de listas. O contrato do repositório vai usar <code>Pagination</code>, que você acabou de definir.</p>
            <Subchapter title="Crie a pasta das interfaces">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/list/app/interfaces
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, você pode criar a pasta pelo editor ou usar <code>New-Item -ItemType Directory -Force src/features/list/app/interfaces</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>app</code>, <code>domain</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
`}</Code>
              <p>Acrescente <code>app</code> ao arquivo, junto do <code>domain</code> da aula anterior. Assim a feature de listas passa a ter uma camada de aplicação.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>interfaces</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/app/mod.rs">{`pub mod interfaces;
`}</Code>
              <p>Crie <code>app/mod.rs</code> com <code>interfaces</code>. O Rust encontrará o contrato pelo caminho declarado a seguir.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/interfaces/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>list_repository</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/app/interfaces/mod.rs" checkpoint>{`pub mod list_repository;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>list_repository</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.contract}>
            <p>Cada operação inclui o usuário como parâmetro. Ao salvar, o contrato recebe o proprietário separadamente do objeto List. O contrato também representa o resultado de uma atualização ou exclusão.</p>
            <Subchapter title={<code>src/features/list/app/interfaces/list_repository.rs</code>}>
              <p>O caso de uso precisa pedir operações de persistência sem conhecer o banco. Defina as entradas, os resultados de negócio e as falhas que essa fronteira consegue representar.</p>
              <Code language="rust" path="src/features/list/app/interfaces/list_repository.rs" checkpoint>{`use crate::{
    features::list::domain::{list::List, list_id::ListId, list_name::ListName},
    features::user::domain::user_id::UserId,
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListRepositoryError {
    #[error("o repositório de listas está temporariamente ocupado")]
    Busy(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível acessar o repositório de listas")]
    Persistence(#[source] Box<dyn std::error::Error + Send + Sync>),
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
    async fn save(&self, owner_id: UserId, list: &List) -> Result<(), ListRepositoryError>;

    /// Retorna até limit + 1 registros para detectar a existência de outra página.
    async fn find_all(
        &self,
        owner_id: UserId,
        pagination: Pagination,
    ) -> Result<Vec<List>, ListRepositoryError>;

    async fn find_by_id(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<Option<List>, ListRepositoryError>;

    async fn update_name(
        &self,
        owner_id: UserId,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError>;

    async fn delete(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<DeleteListOutcome, ListRepositoryError>;
}
`}</Code>
              <p>Este arquivo reúne os tipos e a lógica usados pelos próximos blocos do capítulo. Observe os dados que entram e o resultado que os módulos ao redor podem usar.</p>
            </Subchapter>
            <CodeExample language="text" title="O mesmo ID com proprietários diferentes">{`lista de Lia + owner_id de Lia → lista encontrada
lista de Lia + owner_id de Rui → ausência para Rui
`}</CodeExample>
            <p>A identidade do dono integra a consulta. Saber o ID da lista, sozinho, é insuficiente para obtê-la.</p>
            <Glossary terms={["trait", "result", "async"]} />
          </Chapter>
          <Chapter {...chapters.usecaseModules}>
            <p>O contrato já descreve o que o repositório oferece. Prepare os módulos que vão chamar essas operações.</p>
            <Subchapter title="Crie a pasta dos casos de uso">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/list/app/usecases
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/features/list/app/usecases</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>interfaces</code>, <code>usecases</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/app/mod.rs" checkpoint>{`pub mod interfaces;
pub mod usecases;
`}</Code>
              <p>Substitua o conteúdo de <code>app/mod.rs</code> por esta versão. Ela mantém <code>interfaces</code> e inclui <code>usecases</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>create_list</code>, <code>delete_list</code>, <code>get_list</code>, <code>list_lists</code>, <code>update_list</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/app/usecases/mod.rs">{`pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod update_list;
`}</Code>
              <p>Declare os cinco módulos de operação. Na etapa dos testes, você vai voltar a este arquivo para incluir o módulo de testes.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.usecases}>
            <p>Com o repositório descrito pela interface, implemente o que cada operação faz com a identidade da conta e com os dados que recebe.</p>
            <Subchapter title={<code>src/features/list/app/usecases/create_list.rs</code>}>
              <p>Uma criação precisa associar o novo registro à identidade recebida. Observe de onde vem o vínculo e como o código trata a confirmação da gravação.</p>
              <Code language="rust" path="src/features/list/app/usecases/create_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
};

pub struct CreateList<R> {
    repository: R,
}

impl<R: ListRepository> CreateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        name: ListName,
    ) -> Result<List, ListRepositoryError> {
        let list = List {
            id: ListId::new(),
            name,
        };

        self.repository.save(owner_id, &list).await?;

        Ok(list)
    }
}
`}</Code>
              <p>Crie um ID para a lista e salve o par formado pela lista e pelo <code>owner_id</code>. Se a gravação falhar, <code>?</code> devolve o erro do repositório.</p>
            </Subchapter>
            <CodeExample language="text" title="Como acompanhar a criação">{`UserId autenticado + ListName → CreateList → lista com owner_id → save
`}</CodeExample>
            <p>O caso de uso recebe a identidade de quem age e grava esse vínculo na nova entidade. Nas operações seguintes, a identidade vai no filtro.</p>
            <Subchapter title={<code>src/features/list/app/usecases/get_list.rs</code>}>
              <p>A consulta de um item precisa usar o ID pedido e a identidade de quem consulta. O resultado deve representar o que está acessível para essa conta.</p>
              <Code language="rust" path="src/features/list/app/usecases/get_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId},
    },
    features::user::domain::user_id::UserId,
};

pub struct GetList<R> {
    repository: R,
}

impl<R: ListRepository> GetList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<Option<List>, ListRepositoryError> {
        self.repository.find_by_id(owner_id, id).await
    }
}
`}</Code>
              <p>Passe o ID da conta e o da lista para <code>find_by_id</code>. O resultado pode conter uma lista, indicar ausência ou carregar um erro.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/list_lists.rs</code>}>
              <p>A consulta de uma coleção precisa combinar o filtro de acesso com a paginação. Observe quais argumentos chegam à leitura e como o resultado vira uma página.</p>
              <Code language="rust" path="src/features/list/app/usecases/list_lists.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::list::List,
    },
    features::user::domain::user_id::UserId,
    shared::pagination::{Page, Pagination},
};

pub struct ListLists<R> {
    repository: R,
}

impl<R: ListRepository> ListLists<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        pagination: Pagination,
    ) -> Result<Page<List>, ListRepositoryError> {
        Ok(Page::from_fetched(
            self.repository.find_all(owner_id, pagination).await?,
            pagination,
        ))
    }
}
`}</Code>
              <p>Peça ao repositório os itens no recorte da conta. <code>Page::from_fetched</code> usa o item extra para marcar se há uma página seguinte.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/update_list.rs</code>}>
              <p>Uma alteração precisa encontrar um registro que a conta pode usar e devolver o resultado da escrita. Observe como os valores de entrada chegam até essa decisão.</p>
              <Code language="rust" path="src/features/list/app/usecases/update_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{
            ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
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
        owner_id: UserId,
        id: ListId,
        name: ListName,
    ) -> Result<Option<List>, ListRepositoryError> {
        match self.repository.update_name(owner_id, id, &name).await? {
            UpdateListOutcome::Updated => Ok(Some(List { id, name })),
            UpdateListOutcome::NotFound => Ok(None),
        }
    }
}
`}</Code>
              <p>Envie o proprietário, o ID da lista e o nome validado ao repositório. O <code>match</code> devolve uma lista com o novo nome quando a gravação encontra o recurso.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/delete_list.rs</code>}>
              <p>A exclusão precisa aplicar o filtro de acesso e confirmar se algum registro foi removido. Esse resultado vai informar a operação que chamou o código.</p>
              <Code language="rust" path="src/features/list/app/usecases/delete_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError,
        },
        domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
};

pub struct DeleteList<R> {
    repository: R,
}

impl<R: ListRepository> DeleteList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<DeleteListOutcome, ListRepositoryError> {
        self.repository.delete(owner_id, id).await
    }
}
`}</Code>
              <p>Passe os dois IDs para <code>delete</code>. O resultado do contrato indica se o repositório excluiu a lista ou devolveu <code>NotFound</code>.</p>
            </Subchapter>
            <Glossary terms={["generics", "pagination", "question_mark", "option", "enum_match"]} />
          </Chapter>
          <Chapter {...chapters.testRepository}>
            <p>Os casos de uso estão implementados. Prepare os módulos de teste e os repositórios que vão receber as chamadas. Na aula de SQLite, veremos o filtro por proprietário sendo aplicado às consultas.</p>
            <Subchapter title="Crie a pasta de testes">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/list/app/usecases/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, use o editor ou <code>New-Item -ItemType Directory -Force src/features/list/app/usecases/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/mod.rs</code>}>
              <p>Registre <code>create_list</code>, <code>delete_list</code>, <code>get_list</code>, <code>list_lists</code>, <code>update_list</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/features/list/app/usecases/mod.rs" checkpoint>{`pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod update_list;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o conteúdo do arquivo por esta versão. As declarações anteriores continuam aqui, e <code>#[cfg(test)]</code> inclui <code>tests</code> ao executar <code>cargo test</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>create_list</code>, <code>delete_list</code>, <code>failing_repository</code>, <code>get_list</code>, <code>list_lists</code>, <code>support</code>, <code>update_list</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/mod.rs" checkpoint>{`mod create_list;
mod delete_list;
mod failing_repository;
mod get_list;
mod list_lists;
mod support;
mod update_list;
`}</Code>
              <p>Declare um módulo por operação e os dois arquivos de apoio. As operações vão compartilhar o repositório em memória e o que simula falhas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/support.rs" checkpoint>{`use std::sync::{Arc, Mutex};

use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
    shared::pagination::Pagination,
};

#[derive(Clone, Default)]
pub struct InMemoryListRepository {
    pub lists: Arc<Mutex<Vec<List>>>,
}

impl ListRepository for InMemoryListRepository {
    async fn save(&self, _: UserId, list: &List) -> Result<(), ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");

        lists.push(list.clone());

        Ok(())
    }

    async fn find_all(
        &self,
        _: UserId,
        pagination: Pagination,
    ) -> Result<Vec<List>, ListRepositoryError> {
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

    async fn find_by_id(&self, _: UserId, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        Ok(lists.iter().find(|list| list.id == id).cloned())
    }

    async fn update_name(
        &self,
        _: UserId,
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

    async fn delete(
        &self,
        _: UserId,
        id: ListId,
    ) -> Result<DeleteListOutcome, ListRepositoryError> {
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
`}</Code>
              <p><code>InMemoryListRepository</code> implementa o mesmo contrato que os casos de uso recebem. O <code>Arc</code> permite clonar o acesso ao mesmo vetor, e o <code>Mutex</code> protege cada acesso. Assim o teste pode entregar um clone do repositório ao caso de uso e conferir o estado pela cópia que guardou.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/tests/failing_repository.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/list/app/usecases/tests/failing_repository.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/failing_repository.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
    shared::pagination::Pagination,
};

pub struct FailingListRepository;

fn persistence_error() -> ListRepositoryError {
    ListRepositoryError::Persistence(Box::new(std::io::Error::other("falha simulada")))
}

pub fn assert_persistence_source(error: &ListRepositoryError) {
    assert!(matches!(error, ListRepositoryError::Persistence(_)));
    let source = std::error::Error::source(error).expect("a causa deveria ser preservada");
    assert_eq!(
        source
            .downcast_ref::<std::io::Error>()
            .expect("o tipo da causa deveria ser preservado")
            .to_string(),
        "falha simulada"
    );
}

impl ListRepository for FailingListRepository {
    async fn save(&self, _: UserId, _: &List) -> Result<(), ListRepositoryError> {
        Err(persistence_error())
    }

    async fn find_all(&self, _: UserId, _: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        Err(persistence_error())
    }

    async fn find_by_id(&self, _: UserId, _: ListId) -> Result<Option<List>, ListRepositoryError> {
        Err(persistence_error())
    }

    async fn update_name(
        &self,
        _: UserId,
        _: ListId,
        _: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        Err(persistence_error())
    }

    async fn delete(&self, _: UserId, _: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        Err(persistence_error())
    }
}
`}</Code>
              <p>Cada operação deste repositório devolve uma falha simulada. Use <code>assert_persistence_source</code> para conferir que o caso de uso preservou a categoria e a causa do erro.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test", "test_double", "arc", "mutex", "clone", "error_source"]} />
          </Chapter>
          <Chapter {...chapters.readTests}>
            <p>Comece com criação, busca individual e listagem. Cada cenário usa um repositório próprio e o ID compartilhado em <code>shared</code>.</p>
            <Subchapter title={<code>src/features/list/app/usecases/tests/create_list.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/list/app/usecases/tests/create_list.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/create_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::usecases::{
            create_list::CreateList,
            tests::{
                failing_repository::{FailingListRepository, assert_persistence_source},
                support::InMemoryListRepository,
            },
        },
        domain::list_name::ListName,
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn creates_a_list_with_a_valid_name() {
    let repository = InMemoryListRepository::default();
    let usecase = CreateList::new(repository.clone());

    let list = usecase
        .execute(
            test_user_id(),
            ListName::try_from("  Compras  ".to_string())
                .expect("o nome de teste deveria ser válido"),
        )
        .await
        .expect("a criação da lista deveria funcionar");

    assert_eq!(list.name.as_str(), "Compras");

    let saved_lists = repository
        .lists
        .lock()
        .expect("a trava do repositório de teste deveria estar disponível");

    assert_eq!(saved_lists.len(), 1);
    assert_eq!(saved_lists[0].id, list.id);
    assert_eq!(saved_lists[0].name, list.name);
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = CreateList::new(FailingListRepository)
        .execute(
            test_user_id(),
            ListName::try_from("Escola".to_string()).unwrap(),
        )
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
`}</Code>
              <p>Crie uma lista com um nome já validado e compare o resultado com o registro que ficou no repositório. O outro teste confere a propagação da falha de gravação.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/tests/get_list.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/list/app/usecases/tests/get_list.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/get_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::{
            interfaces::list_repository::ListRepository,
            usecases::{
                get_list::GetList,
                tests::{
                    failing_repository::{FailingListRepository, assert_persistence_source},
                    support::InMemoryListRepository,
                },
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::test_support::test_user_id,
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
        .save(test_user_id(), &list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = GetList::new(repository);
    let found = usecase
        .execute(test_user_id(), list.id)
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
            .execute(test_user_id(), ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = GetList::new(FailingListRepository)
        .execute(test_user_id(), ListId::new())
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
`}</Code>
              <p>Salve uma lista de exemplo para buscar pelo ID. Os demais cenários conferem o retorno para um ID ausente e para uma falha do repositório.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/tests/list_lists.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/list/app/usecases/tests/list_lists.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/list_lists.rs" checkpoint>{`use crate::{
    features::list::{
        app::{
            interfaces::list_repository::ListRepository,
            usecases::{
                list_lists::ListLists,
                tests::{
                    failing_repository::{FailingListRepository, assert_persistence_source},
                    support::InMemoryListRepository,
                },
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::{pagination::Pagination, test_support::test_user_id},
};

#[tokio::test]
async fn returns_saved_lists() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = ListLists::new(repository);
    let lists = usecase
        .execute(test_user_id(), Default::default())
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
            .execute(test_user_id(), Default::default())
            .await
            .expect("a consulta do repositório vazio deveria funcionar")
            .items
            .is_empty()
    );
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = ListLists::new(FailingListRepository)
        .execute(test_user_id(), Pagination::default())
        .await
        .unwrap_err();
    assert_persistence_source(&error);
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
        repository.save(test_user_id(), &list).await.unwrap();
        ids.push(list.id);
    }
    let page = ListLists::new(repository)
        .execute(test_user_id(), Pagination::new(1, 1).unwrap())
        .await
        .unwrap();
    assert_eq!(page.items.len(), 1);
    assert_eq!(page.items[0].id, ids[1]);
    assert!(page.has_more);
    assert_eq!(page.pagination.limit(), 1);
    assert_eq!(page.pagination.offset(), 1);
}
`}</Code>
              <p>Confira a resposta com listas e com o repositório vazio. O cenário de paginação salva três itens e pede uma página com deslocamento de um e limite de um. Já o repositório que falha permite conferir a causa devolvida.</p>
            </Subchapter>
            <Glossary terms={["tests", "test_double", "pagination", "option", "error_source"]} />
          </Chapter>
          <Chapter {...chapters.writeTests}>
            <p>Agora exercite as operações de escrita restantes. Guarde um acesso ao repositório para verificar o estado antes e depois da operação.</p>
            <Subchapter title={<code>src/features/list/app/usecases/tests/update_list.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/list/app/usecases/tests/update_list.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/update_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::{
            interfaces::list_repository::ListRepository,
            usecases::{
                tests::{
                    failing_repository::{FailingListRepository, assert_persistence_source},
                    support::InMemoryListRepository,
                },
                update_list::UpdateList,
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn updates_existing_list_name() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = UpdateList::new(repository.clone());
    let updated = usecase
        .execute(
            test_user_id(),
            list.id,
            ListName::try_from("  Escola  ".to_string()).expect("o novo nome deveria ser válido"),
        )
        .await
        .expect("a atualização deveria funcionar")
        .expect("a lista a atualizar deveria existir");
    assert_eq!(updated.name.as_str(), "Escola");
    let saved = repository
        .find_by_id(test_user_id(), list.id)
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
            .execute(test_user_id(), ListId::new(), name)
            .await
            .expect("a atualização de ID inexistente deveria retornar sem erro")
            .is_none()
    );
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = UpdateList::new(FailingListRepository)
        .execute(
            test_user_id(),
            ListId::new(),
            ListName::try_from("Escola".to_string()).unwrap(),
        )
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
`}</Code>
              <p>Salve uma lista e altere seu nome. Consulte o mesmo repositório pelo ID para confirmar o nome guardado. Os outros testes cobrem o ID ausente e a falha de atualização.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/app/usecases/tests/delete_list.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/list/app/usecases/tests/delete_list.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/features/list/app/usecases/tests/delete_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::{
            interfaces::list_repository::{DeleteListOutcome, ListRepository},
            usecases::{
                delete_list::DeleteList,
                tests::{
                    failing_repository::{FailingListRepository, assert_persistence_source},
                    support::InMemoryListRepository,
                },
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::test_support::test_user_id,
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
        .save(test_user_id(), &list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = DeleteList::new(repository.clone());
    assert_eq!(
        usecase
            .execute(test_user_id(), list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );
    assert!(
        repository
            .find_by_id(test_user_id(), list.id)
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
            .execute(test_user_id(), ListId::new())
            .await
            .expect("a exclusão de ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = DeleteList::new(FailingListRepository)
        .execute(test_user_id(), ListId::new())
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
`}</Code>
              <p>Depois de excluir a lista, consulte o ID para conferir que ele sumiu. Garanta também que a exclusão de um ID ausente devolve <code>NotFound</code> e que um erro preserva a causa.</p>
            </Subchapter>
            <CodeExample language="text" title="O que a asserção de escrita precisa garantir">{`Rui tenta alterar a lista de Lia → recurso indisponível para Rui → Lia ainda lê o nome anterior
`}</CodeExample>
            <p>Confira o resultado e o estado que ficou guardado. Os dois olhares distinguem rejeitar a chamada de preservar de fato os dados.</p>
            <Glossary terms={["tests", "clone", "test_double", "enum_match", "error_source"]} />
          </Chapter>
          <Chapter {...chapters.verify}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 51 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters.files}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/
└── main.rs
src/features/list/
└── mod.rs
src/features/list/app/
└── mod.rs
src/features/list/app/interfaces/
├── list_repository.rs
└── mod.rs
src/features/list/app/usecases/
├── create_list.rs
├── delete_list.rs
├── get_list.rs
├── list_lists.rs
├── mod.rs
├── tests/
│   ├── create_list.rs
│   ├── delete_list.rs
│   ├── failing_repository.rs
│   ├── get_list.rs
│   ├── list_lists.rs
│   ├── mod.rs
│   ├── support.rs
│   └── update_list.rs
└── update_list.rs
src/shared/
├── mod.rs
├── pagination.rs
└── test_support.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
