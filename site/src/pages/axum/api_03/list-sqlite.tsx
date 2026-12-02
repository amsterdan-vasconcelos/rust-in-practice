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
  "Escrever SQL com owner_id em todas as operações",
  "Verificar busca, alteração e exclusão de dados isolados"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie a pasta do repositório" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "defina-erros-e-linhas-validas", title: "3. Defina erros e linhas válidas" },
  { id: "insira-e-busque-listas-da-conta", title: "4. Insira e busque listas da conta" },
  { id: "filtre-a-escrita-e-monte-o-adaptador", title: "5. Filtre a escrita e monte o adaptador" },
  { id: "prepare-os-modulos-de-teste", title: "6. Prepare a pasta e os módulos de teste" },
  { id: "confira-as-operacoes-e-os-indices", title: "7. Confira as operações e os índices" },
  { id: "teste-escrita-e-plano-de-listas", title: "8. Teste as escritas e o índice de listas" },
  { id: "confira-a-etapa-antes-de-continuar", title: "9. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "10. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("list-sqlite")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>No SQLite, um UUID identifica a lista. Agora vamos conferir o dono na mesma consulta que lê, altera ou exclui o registro.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Onde a consulta aplica o dono da lista</p>
            <ol class="grid gap-1">
              <li>Converta as linhas sem abrir mão das validações do domínio.</li>
              <li>Use o proprietário no SQL de leitura e escrita.</li>
              <li>Verifique os dados e o plano de consulta.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na raiz do projeto, crie a pasta que vai receber o adaptador SQLite da feature.</p>
            <Code language="bash">{`mkdir -p src/features/list/infra/repositories/sqlite
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>app</code>, <code>domain</code>, <code>infra</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>app</code>, <code>domain</code>, <code>infra</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>repositories</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod repositories;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>repositories</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>sqlite</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/repositories/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>sqlite</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>delete_list</code>, <code>error</code>, <code>find_list</code>, <code>find_lists</code>, <code>list_row</code>, <code>save_list</code>, <code>update_list</code>, <code>sqlite_list_repository</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/mod.rs">{`mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod sqlite_list_repository;
`}</Code>
              <p>Declare os módulos do adaptador. Comece a implementação pelos erros e pela conversão das linhas.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Prepare a conversão que as operações vão usar quando o banco falhar. Depois defina o modelo de persistência com o ID do proprietário.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/error.rs</code>}>
              <p>Os casos de uso esperam erros do contrato. Converta as falhas do SQL antes de usar o operador de propagação nas operações do repositório.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/error.rs" checkpoint>{`use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::sqlite::sql::{QueryFailure, classify},
};

impl From<sqlx::Error> for ListRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
`}</Code>
              <p>O adaptador converte o erro do SQLx no erro de persistência da camada de aplicação de lista. Por isso uma query pode usar ? depois do await e manter a causa disponível.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/list_row.rs</code>}>
              <p>O SQLite devolve os campos em tipos compatíveis com suas colunas. Crie um tipo de leitura que possa transformar a linha em valores válidos do domínio.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/list_row.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(sqlx::FromRow)]
pub struct ListRow {
    id: String,
    name: String,
}

impl ListRow {
    pub fn into_list(self) -> Result<List, ListRepositoryError> {
        let id: ListId = self
            .id
            .parse()
            .map_err(|error| ListRepositoryError::Persistence(Box::new(error)))?;
        let name = ListName::try_from(self.name)
            .map_err(|error| ListRepositoryError::Persistence(Box::new(error)))?;
        Ok(List { id, name })
    }
}
`}</Code>
              <p>FromRow lê as colunas do SQLite e constrói a representação de lista. Em seguida, o método de conversão valida os campos com os tipos de domínio. Assim um registro antigo ou corrompido pode produzir um erro controlado.</p>
            </Subchapter>
            <CodeExample language="text" title="Do registro ao tipo da aplicação">{`list_row.owner_id (texto) → parse::<UserId>() → List.owner_id
`}</CodeExample>
            <p>A linha só vira uma entidade depois de interpretar seus campos. Assim uma inconsistência de escrita no banco aparece como erro de persistência.</p>
            <Glossary terms={["error_source", "sqlx", "fallible_conversion"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>A criação grava a identidade da lista. Nas buscas, aplique o filtro de propriedade antes de ordenar por nome e ID ou de pular registros da página.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/save_list.rs</code>}>
              <p>Na gravação, os campos recebidos da aplicação precisam chegar ao banco em parâmetros. Observe como o repositório devolve o resultado da escrita.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/save_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::{
    list::{app::interfaces::list_repository::ListRepositoryError, domain::list::List},
    user::domain::user_id::UserId,
};

pub async fn save_list(
    pool: &SqlitePool,
    owner_id: UserId,
    list: &List,
) -> Result<(), ListRepositoryError> {
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES (?1, ?2, ?3)")
        .bind(list.id.to_string())
        .bind(list.name.as_str())
        .bind(owner_id.to_string())
        .execute(pool)
        .await?;

    Ok(())
}
`}</Code>
              <p>A função recebe o usuário e o valor da lista. Junto de id e name, grava owner_id para permitir que as próximas operações filtrem pela mesma conta.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/find_list.rs</code>}>
              <p>A leitura começa pelas condições da consulta. Em seguida, acompanhe como o código distingue uma linha retornada, uma lista de resultados e uma falha de persistência.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/find_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::{
    list::{
        app::interfaces::list_repository::ListRepositoryError,
        domain::{list::List, list_id::ListId},
        infra::repositories::sqlite::list_row::ListRow,
    },
    user::domain::user_id::UserId,
};

pub async fn find_list(
    pool: &SqlitePool,
    owner_id: UserId,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let row =
        sqlx::query_as::<_, ListRow>("SELECT id, name FROM lists WHERE id = ?1 AND owner_id = ?2")
            .bind(id.to_string())
            .bind(owner_id.to_string())
            .fetch_optional(pool)
            .await?;

    row.map(ListRow::into_list).transpose()
}
`}</Code>
              <p>A busca combina o ID da lista e o do proprietário. Se um dos dois não corresponder, o contrato recebe ausência.</p>
            </Subchapter>
            <CodeExample language="sql" title="O filtro de uma busca por ID">{`WHERE id = ?1 AND owner_id = ?2
`}</CodeExample>
            <p>O primeiro parâmetro escolhe a lista e o segundo exige o dono. Mesmo um ID válido deixa de produzir uma linha quando a identidade é de outra conta.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/find_lists.rs</code>}>
              <p>A leitura começa pelas condições da consulta. Em seguida, acompanhe como o código distingue uma linha retornada, uma lista de resultados e uma falha de persistência.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/find_lists.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepositoryError, domain::list::List,
            infra::repositories::sqlite::list_row::ListRow,
        },
        user::domain::user_id::UserId,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str =
    "SELECT id, name FROM lists WHERE owner_id = ?1 ORDER BY name, id LIMIT ?2 OFFSET ?3";

pub async fn find_lists(
    pool: &SqlitePool,
    owner_id: UserId,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sqlx::query_as::<_, ListRow>(SQL)
        .bind(owner_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .fetch_all(pool)
        .await?;

    rows.into_iter().map(ListRow::into_list).collect()
}
`}</Code>
              <p>O WHERE restringe por owner_id antes de ORDER BY, LIMIT e OFFSET. Esse detalhe dá a cada conta suas próprias páginas. Ordenar também por id desempata nomes iguais.</p>
            </Subchapter>
            <Glossary terms={["sql_parameters", "sql_order", "pagination", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Leve o proprietário até o WHERE de UPDATE e DELETE. Só conecte o repositório aos casos de uso depois que todas as operações estiverem prontas.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/update_list.rs</code>}>
              <p>Uma alteração precisa encontrar um registro que a conta pode usar e devolver o resultado da escrita. Observe como os valores de entrada chegam até essa decisão.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/update_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
        domain::{list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
};

pub async fn update_list(
    pool: &SqlitePool,
    owner_id: UserId,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let affected = sqlx::query("UPDATE lists SET name = ?1 WHERE id = ?2 AND owner_id = ?3")
        .bind(name.as_str())
        .bind(id.to_string())
        .bind(owner_id.to_string())
        .execute(pool)
        .await?;

    Ok(if affected.rows_affected() > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
`}</Code>
              <p>O filtro verifica quem pode renomear a lista na mesma operação que altera o nome. O retorno distingue o registro alterado do recurso ausente ou inacessível.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/delete_list.rs</code>}>
              <p>A exclusão precisa aplicar o filtro de acesso e confirmar se algum registro foi removido. Esse resultado vai informar a operação que chamou o código.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/delete_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
        domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
};

pub async fn delete_list(
    pool: &SqlitePool,
    owner_id: UserId,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let affected = sqlx::query("DELETE FROM lists WHERE id = ?1 AND owner_id = ?2")
        .bind(id.to_string())
        .bind(owner_id.to_string())
        .execute(pool)
        .await?;

    Ok(if affected.rows_affected() > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
`}</Code>
              <p>DELETE usa id e owner_id. A conexão com chaves estrangeiras habilitadas faz o banco excluir as tarefas ligadas à lista removida.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/sqlite_list_repository.rs</code>}>
              <p>As operações SQL já estão separadas em funções. Monte o adaptador que guarda o pool e encaminha cada método do contrato à função apropriada.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/sqlite_list_repository.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            delete_list::delete_list, find_list::find_list, find_lists::find_lists,
            save_list::save_list, update_list::update_list,
        },
    },
    features::user::domain::user_id::UserId,
    shared::pagination::Pagination,
};

pub struct SqliteListRepository {
    pool: SqlitePool,
}

impl SqliteListRepository {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

impl ListRepository for SqliteListRepository {
    async fn save(&self, owner_id: UserId, list: &List) -> Result<(), ListRepositoryError> {
        save_list(&self.pool, owner_id, list).await
    }

    async fn find_all(
        &self,
        owner_id: UserId,
        pagination: Pagination,
    ) -> Result<Vec<List>, ListRepositoryError> {
        find_lists(&self.pool, owner_id, pagination).await
    }

    async fn find_by_id(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<Option<List>, ListRepositoryError> {
        find_list(&self.pool, owner_id, id).await
    }

    async fn update_name(
        &self,
        owner_id: UserId,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        update_list(&self.pool, owner_id, id, name).await
    }

    async fn delete(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<DeleteListOutcome, ListRepositoryError> {
        delete_list(&self.pool, owner_id, id).await
    }
}
`}</Code>
              <p>Esta estrutura guarda o SqlitePool compartilhável. A implementação da trait distribui cada método para a função que contém a operação do banco. O caso de uso pode continuar dependendo só do contrato.</p>
            </Subchapter>
            <CodeExample language="text" title="Como o SQL confirma uma alteração">{`Lista acessível ao dono → escrita afeta uma linha
Lista ausente ou fora da conta → escrita afeta zero linhas
`}</CodeExample>
            <p>A checagem do dono e a alteração acontecem no mesmo comando. O repositório usa as linhas afetadas para escolher o resultado do contrato.</p>
            <Glossary terms={["sql_returning", "foreign_key", "sql_parameters", "trait"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Com as consultas e o adaptador prontos, prepare os arquivos usados para testar o banco real.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/list/infra/repositories/sqlite/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/features/list/infra/repositories/sqlite/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/mod.rs</code>}>
              <p>Registre <code>delete_list</code>, <code>error</code>, <code>find_list</code>, <code>find_lists</code>, <code>list_row</code>, <code>save_list</code>, <code>update_list</code>, <code>sqlite_list_repository</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/mod.rs" checkpoint>{`mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod sqlite_list_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com <code>#[cfg(test)]</code> e o módulo <code>tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>deletes</code>, <code>queries</code>, <code>query_plans</code>, <code>saves</code>, <code>support</code>, <code>updates</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>Declare os cenários e o módulo de apoio. O próximo capítulo começa pela preparação da base de dados usada pelos testes.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Com o repositório montado, teste o retorno de cada operação. Os planos verificam se o banco consegue percorrer os índices que acompanham o filtro e a ordem.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/support.rs" checkpoint>{`pub use crate::infra::database::sqlite::test_support::owned_test_database as test_database;
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/deletes.rs</code>}>
              <p>Confira o que acontece com o registro escolhido e com os registros que precisam sobreviver à exclusão.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/deletes.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            sqlite_list_repository::SqliteListRepository, tests::support::test_database,
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn deletes_existing_list() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(test_user_id(), &other).await.unwrap();

    assert_eq!(
        repository
            .delete(test_user_id(), list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );

    let rows = sqlx::query("SELECT id FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows.len(), 1);
    assert_eq!(
        sqlx::Row::get::<&str, _>(&rows[0], "id"),
        other.id.to_string()
    );
    assert_eq!(
        repository.delete(test_user_id(), list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert_eq!(
        repository
            .delete(test_user_id(), ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>deletes_existing_list</code>, <code>delete_returns_not_found_for_missing_id</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/queries.rs</code>}>
              <p>Monte linhas conhecidas para conferir quais voltam da consulta. Inclua casos sem resultado e dados que precisam ficar fora do filtro.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/queries.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            sqlite_list_repository::SqliteListRepository, tests::support::test_database,
        },
    },
    shared::test_support::{TEST_USER_ID, test_user_id},
};

#[tokio::test]
async fn finds_saved_lists() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);

    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let lists = repository
        .find_all(test_user_id(), Default::default())
        .await
        .expect("a listagem deveria funcionar");
    assert_eq!(lists.len(), 1);
    assert_eq!(lists[0].id, list.id);
    assert_eq!(lists[0].name, list.name);
}

#[tokio::test]
async fn rejects_invalid_data_from_database() {
    let database = test_database().await;
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES (?1, ?2, ?3)")
        .bind("invalid-uuid")
        .bind("Compras")
        .bind(TEST_USER_ID)
        .execute(&database)
        .await
        .expect("o registro inválido deveria ser inserido para o teste");
    let repository = SqliteListRepository::new(database.clone());

    let error = repository
        .find_all(test_user_id(), Default::default())
        .await
        .expect_err("o UUID inválido armazenado deveria impedir a reconstrução da lista");
    assert!(matches!(&error, ListRepositoryError::Persistence(_)));
    let source = std::error::Error::source(&error)
        .expect("o erro de persistência deveria preservar sua causa");
    assert!(source.downcast_ref::<uuid::Error>().is_some());
}

#[tokio::test]
async fn finds_list_by_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let found = repository
        .find_by_id(test_user_id(), list.id)
        .await
        .expect("a busca por ID deveria funcionar")
        .expect("a lista salva deveria existir");
    assert_eq!(found.id, list.id);
    assert_eq!(found.name, list.name);
}

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert!(
        repository
            .find_all(test_user_id(), Default::default())
            .await
            .expect("a listagem vazia deveria funcionar")
            .is_empty()
    );
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert!(
        repository
            .find_by_id(test_user_id(), ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}
`}</Code>
              <p>Este arquivo verifica 5 cenários, entre eles <code>finds_saved_lists</code>, <code>rejects_invalid_data_from_database</code>, <code>finds_list_by_id</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["tests", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>A leitura já mostrou quais listas estão visíveis. Agora confira o que fica gravado depois de salvar ou atualizar e como o SQLite acha a próxima página.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/saves.rs</code>}>
              <p>Acione a escrita e confira os dados gravados. Os casos de erro devem provar que uma entrada recusada não substitui o que já existia.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/saves.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            sqlite_list_repository::SqliteListRepository, tests::support::test_database,
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn saves_a_list_in_sqlite() {
    let database = test_database().await;

    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let rows = sqlx::query("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta SQL deveria funcionar");

    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(sqlx::Row::get::<&str, _>(row, 0), list.id.to_string());
    assert_eq!(sqlx::Row::get::<&str, _>(row, 1), "Compras");
}

#[tokio::test]
async fn rejects_a_duplicate_list_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };

    repository
        .save(test_user_id(), &list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(test_user_id(), &list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation(_))
    ));
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>saves_a_list_in_sqlite</code>, <code>rejects_a_duplicate_list_id</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/updates.rs</code>}>
              <p>Compare os valores antes e depois da atualização. Assim fica visível que só a operação autorizada altera o campo esperado.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/updates.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            sqlite_list_repository::SqliteListRepository, tests::support::test_database,
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn updates_list_name() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(test_user_id(), &other).await.unwrap();

    let name = ListName::try_from("Escola".to_string()).expect("o novo nome deveria ser válido");
    assert_eq!(
        repository
            .update_name(test_user_id(), list.id, &name)
            .await
            .expect("a atualização deveria funcionar"),
        UpdateListOutcome::Updated
    );
    let rows = sqlx::query("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .fetch_all(&database)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(sqlx::Row::get::<Option<&str>, _>(row, 0), Some("Escola"));
    let all = repository
        .find_all(test_user_id(), Default::default())
        .await
        .unwrap();
    assert_eq!(all.len(), 2);
    let preserved = all.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
}

#[tokio::test]
async fn update_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert_eq!(
        repository
            .update_name(test_user_id(), ListId::new(), &name)
            .await
            .expect("a atualização por ID inexistente deveria retornar sem erro"),
        UpdateListOutcome::NotFound
    );
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>updates_list_name</code>, <code>update_returns_not_found_for_missing_id</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/query_plans.rs</code>}>
              <p>Os resultados corretos também podem vir de um plano mais caro. Confira qual índice o SQLite escolhe para a consulta e se há ordenação extra.</p>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/query_plans.rs" checkpoint>{`use crate::{
    features::list::infra::repositories::sqlite::{find_lists::SQL, tests::support::test_database},
    shared::test_support::TEST_USER_ID,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é a constante do repositório. Os valores continuam em bind.
    let query = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows = sqlx::query(query)
        .bind(TEST_USER_ID)
        .bind(51)
        .bind(100)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| sqlx::Row::get::<&str, _>(row, "detail"))
        .collect();
    let plan = details.join("\\n");
    assert!(plan.contains("lists_owner_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
`}</Code>
              <p>EXPLAIN QUERY PLAN pede ao SQLite um resumo da estratégia. Os testes verificam o índice que cobre o filtro e a ordenação da página. A ausência de uma ordenação temporária indica que o banco conseguiu devolver as linhas na ordem do índice.</p>
            </Subchapter>
            <CodeExample language="text" title="Leitura de um plano de consulta">{`Filtro: owner_id
Ordem: name, id
Índice esperado: lists_owner_name_id_idx
`}</CodeExample>
            <p><code>EXPLAIN QUERY PLAN</code> mostra a estratégia que o SQLite escolheu. O teste procura o índice e verifica que não apareceu uma operação separada de ordenação.</p>
            <Glossary terms={["memory_db", "sql_index", "foreign_key", "tests"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 123 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/list/
└── mod.rs
src/features/list/infra/
└── mod.rs
src/features/list/infra/repositories/
└── mod.rs
src/features/list/infra/repositories/sqlite/
├── delete_list.rs
├── error.rs
├── find_list.rs
├── find_lists.rs
├── list_row.rs
├── mod.rs
├── save_list.rs
├── sqlite_list_repository.rs
└── update_list.rs
src/features/list/infra/repositories/sqlite/tests/
├── deletes.rs
├── mod.rs
├── queries.rs
├── query_plans.rs
├── saves.rs
├── support.rs
└── updates.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
