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
  "Salvar condicionalmente à existência da lista",
  "Consultar lista e tarefas num mesmo statement",
  "Verificar cascata e persistência em disco"
]

const chapters = {
  chapter2: { id: "evolua-o-esquema-do-banco", title: "1. Evolua o esquema do banco" },
  databaseTests: { id: "teste-migracao-reabertura-e-integridade", title: "2. Teste migração, reabertura e integridade" },
  chapter1: { id: "declare-os-modulos-do-repositorio-de-tarefas", title: "3. Declare os módulos do repositório de tarefas" },
  chapter3: { id: "reconstrua-a-entidade-e-implemente-gravacao-e-consulta", title: "4. Reconstrua a entidade e implemente gravação e consulta" },
  chapter4: { id: "implemente-atualizacao-exclusao-e-conecte-o-contrato", title: "5. Implemente atualização, exclusão e conecte o contrato" },
  chapter5: { id: "teste-gravacao-e-consulta-no-turso", title: "6. Teste gravação e consulta no SQLite" },
  chapter6: { id: "teste-atualizacao-exclusao-e-reabertura", title: "7. Teste atualização e exclusão de tarefas" },
  chapter7: { id: "confira-esta-versao", title: "8. Confira esta versão" },
  chapter8: { id: "confira-os-arquivos-da-aula", title: "9. Confira os arquivos da aula" },
  chapter9: { id: "confira-sua-compreensao", title: "10. Confira sua compreensão" },
}

export default function TaskSqliteLesson() {
  const { lesson, total, pagination } = getLessonPage("08-task-sqlite")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter2}>
            <p>Com a tabela e o índice de listas prontos, acrescente os scripts <code>0003</code> e <code>0004</code> para as tarefas. A chave estrangeira preserva o vínculo com a lista, e ON DELETE CASCADE remove as tarefas quando a lista é excluída. Aplique os scripts sem perder os dados já gravados.</p>
            <Subchapter title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs" checkpoint>{`pub mod connection;
pub mod error;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>connection</code> e <code>error</code> continuam públicos. O novo módulo <code>tests</code> verifica a infraestrutura compartilhada do banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/migrations/0003_create_tasks.sql</code>}>
              <Code language="sql" path="src/infra/database/sqlite/migrations/0003_create_tasks.sql" checkpoint>{`CREATE TABLE IF NOT EXISTS tasks (
 id TEXT PRIMARY KEY NOT NULL,
 list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
 name TEXT NOT NULL,
 description TEXT
);
`}</Code>
              <p>Cada tarefa guarda a chave da lista em list_id. A restrição impede referências a listas inexistentes.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/migrations/0004_index_tasks.sql</code>}>
              <Code language="sql" path="src/infra/database/sqlite/migrations/0004_index_tasks.sql" checkpoint>{`CREATE INDEX IF NOT EXISTS tasks_list_name_id_idx ON tasks(list_id, name, id);
`}</Code>
              <p>O índice acompanha os campos usados para filtrar ou ordenar a página.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/connection.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/connection.rs" checkpoint>{`use sqlx::{
    SqlitePool,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
};

pub async fn open_database(path: &str) -> Result<SqlitePool, sqlx::Error> {
    let options = SqliteConnectOptions::new()
        .filename(path)
        .in_memory(path == ":memory:")
        .create_if_missing(true)
        .foreign_keys(true);

    let database = SqlitePoolOptions::new()
        .max_connections(1)
        .idle_timeout(None)
        .max_lifetime(None)
        .connect_with(options)
        .await?;

    let mut transaction = database.begin().await?;

    for statement in [
        include_str!("migrations/0001_create_lists.sql"),
        include_str!("migrations/0002_index_lists.sql"),
        include_str!("migrations/0003_create_tasks.sql"),
        include_str!("migrations/0004_index_tasks.sql"),
    ] {
        sqlx::query(statement).execute(&mut *transaction).await?;
    }

    transaction.commit().await?;

    Ok(database)
}
`}</Code>
              <p><code>open_database</code> passa a aplicar os quatro scripts na mesma transação. As chaves estrangeiras já estão ativadas nas conexões do pool. A tabela de tarefas pode usar essa configuração para exigir uma lista existente.</p>
            </Subchapter>
            <Glossary terms={["modules", "sql_schema", "sql_index", "foreign_key", "include_str", "sqlx", "sql_transaction", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.databaseTests}>
            <p>Antes de implementar o repositório de tarefas, teste as migrações e a conexão global. A suíte verifica se é possível migrar um banco antigo, reabrir o arquivo preservando os dados e rejeitar tarefas órfãs.</p>
            <Subchapter title={<code>src/infra/database/sqlite/tests.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/tests.rs" checkpoint>{`use std::path::PathBuf;

use sqlx::{Connection, SqliteConnection, sqlite::SqliteConnectOptions};
use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database,
    error::{QueryFailure, classify},
};

struct TemporaryDatabase {
    directory: PathBuf,
}

impl TemporaryDatabase {
    fn new() -> Self {
        let directory =
            std::env::temp_dir().join(format!("lists-and-tasks-test-{}", Uuid::new_v4()));
        std::fs::create_dir(&directory).expect("a pasta temporária deveria ser criada");
        Self { directory }
    }

    fn path(&self) -> String {
        self.directory
            .join("test.db")
            .to_str()
            .expect("o caminho deveria conter texto válido")
            .to_owned()
    }
}

impl Drop for TemporaryDatabase {
    fn drop(&mut self) {
        // Limpeza também ao encerrar um teste com panic, sem provocar um segundo panic.
        let _ = std::fs::remove_dir_all(&self.directory);
    }
}

#[tokio::test]
async fn initializes_legacy_database_without_losing_existing_lists() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    {
        let options = SqliteConnectOptions::new()
            .filename(&path)
            .create_if_missing(true);
        let mut connection = SqliteConnection::connect_with(&options).await.unwrap();
        sqlx::query(include_str!("migrations/0001_create_lists.sql"))
            .execute(&mut connection)
            .await
            .unwrap();
        sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Já existente")
            .execute(&mut connection)
            .await
            .unwrap();
        connection.close().await.unwrap();
    }

    let database = open_database(&path)
        .await
        .expect("o banco antigo deveria ser inicializado");
    let rows: Vec<(String, String)> = sqlx::query_as("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(rows, vec![(list_id.clone(), "Já existente".to_owned())]);

    sqlx::query("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, NULL)")
        .bind(Uuid::new_v4().to_string())
        .bind(list_id)
        .bind("Estudar".to_string())
        .execute(&database)
        .await
        .expect("a migração deveria disponibilizar a tabela de tarefas");
    database.close().await;
}

#[tokio::test]
async fn reopening_database_preserves_lists_and_tasks() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    let task_id = Uuid::new_v4().to_string();
    {
        let database = open_database(&path).await.unwrap();
        sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Escola")
            .execute(&database)
            .await
            .unwrap();
        sqlx::query("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, ?4)")
            .bind(task_id.as_str())
            .bind(list_id.as_str())
            .bind("Estudar")
            .bind("Descrição persistida")
            .execute(&database)
            .await
            .unwrap();
        database.close().await;
    }

    for reopening in 1..=2 {
        let database = open_database(&path)
            .await
            .expect("o banco deveria reabrir sem repetir ou apagar dados");
        let rows: Vec<(String, String, String, String, Option<String>)> = sqlx::query_as(
            "SELECT lists.id, lists.name, tasks.id, tasks.name, tasks.description
             FROM lists JOIN tasks ON tasks.list_id = lists.id",
        )
        .fetch_all(&database)
        .await
        .unwrap();
        assert_eq!(
            rows,
            vec![(
                list_id.clone(),
                "Escola".to_owned(),
                task_id.clone(),
                "Estudar".to_owned(),
                Some("Descrição persistida".to_owned())
            )],
            "reabertura {reopening}"
        );
        database.close().await;
    }
}

#[tokio::test]
async fn each_connection_rejects_tasks_without_an_existing_list() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let first = open_database(&path).await.unwrap();
    let second = open_database(&path).await.unwrap();

    for database in [&first, &second] {
        let error = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
            .bind(Uuid::new_v4().to_string())
            .bind(Uuid::new_v4().to_string())
            .bind("Órfã")
            .execute(database)
            .await
            .expect_err("cada conexão deveria aplicar a chave estrangeira");
        assert!(matches!(classify(&error), QueryFailure::Constraint));
    }

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&first)
        .await
        .unwrap();
    assert_eq!(count, 0);
    first.close().await;
    second.close().await;
}
`}</Code>
              <p>Os testes com arquivo temporário verificam a migração de uma base antiga e a reabertura sem perda de dados. Outro teste usa duas conexões e tenta inserir uma tarefa com <code>list_id</code> inexistente em ambas para conferir que a chave estrangeira vale em cada conexão.</p>
            </Subchapter>
            <Subchapter title="Rode os testes do banco">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`cargo test infra::database::sqlite::tests
`}</Code>
              <p>O filtro roda os testes de conexão e migração sem incluir a suíte dos repositórios.</p>
            </Subchapter>
            <p>O resultado esperado é de 3 testes aprovados.</p>
            <Glossary terms={["sqlx", "sql_schema", "foreign_key", "tokio", "tests", "unwrap", "uuid"]} />
          </Chapter>
          <Chapter {...chapters.chapter1}>
            <p>Com a conexão e o esquema atualizados, prepare o repositório de tarefas. Os próximos arquivos pertencem à infraestrutura da feature.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/infra/repositories/sqlite
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/infra/repositories/sqlite</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>infra</code> na feature e siga até os módulos do repositório.</p>
            <Subchapter title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>A feature passa a expor <code>infra</code> ao lado de <code>app</code> e <code>domain</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
`}</Code>
              <p>Exponha <code>repositories</code> para registrar a persistência de tarefas antes dos serviços e da camada HTTP.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>A declaração <code>sqlite</code> dá acesso à implementação de persistência adotada para tarefas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/mod.rs" checkpoint>{`mod delete_task;
mod error;
mod find_tasks_by_list;
mod save_task;
mod task_row;
mod update_task;

pub mod sqlite_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Os detalhes de SQL, erros e mapeamento de linhas ficam privados. O adaptador <code>sqlite_task_repository</code> fica público e a suíte só é declarada durante os testes.</p>
            </Subchapter>
            <p>Com <code>mod error;</code> declarado, implemente a conversão de erros antes de escrever as operações que executam SQL.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/error.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/error.rs" checkpoint>{`use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::database::sqlite::error::{QueryFailure, classify},
};

impl From<sqlx::Error> for TaskRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy,
            QueryFailure::Constraint => Self::ConstraintViolation,
            QueryFailure::Persistence => Self::Persistence,
        }
    }
}
`}</Code>
              <p><code>From&lt;sqlx::Error&gt;</code> traduz falhas do driver em <code>TaskRepositoryError</code>. Assim, se uma conexão ou instrução SQL devolver <code>Err(sqlx::Error)</code>, o <code>?</code> usa essa conversão antes de retornar <code>Err(TaskRepositoryError)</code>. As funções de gravação e consulta dependem dessa implementação.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules", "sqlx", "from_into", "question_mark", "result"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com a conversão de erros pronta, comece por <code>TaskRow</code>, que reconstrói a entidade a partir do banco. Depois use o modelo na gravação e na consulta por lista. A gravação confere a existência da lista no mesmo comando SQL.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/task_row.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/task_row.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
};

#[derive(Debug, sqlx::FromRow)]
pub struct TaskRow {
    id: String,
    list_id: String,
    name: String,
    description: Option<String>,
}

impl TaskRow {
    pub fn into_task(self) -> Result<Task, TaskRepositoryError> {
        let id: TaskId = self
            .id
            .parse()
            .map_err(|_| TaskRepositoryError::Persistence)?;
        let list_id: ListId = self
            .list_id
            .parse()
            .map_err(|_| TaskRepositoryError::Persistence)?;
        let name = TaskName::try_from(self.name).map_err(|_| TaskRepositoryError::Persistence)?;
        let description = match self.description {
            Some(text) => {
                let description = TaskDescription::try_from(text)
                    .map_err(|_| TaskRepositoryError::Persistence)?;

                Some(description)
            }
            None => None,
        };

        Ok(Task {
            id,
            list_id,
            name,
            description,
        })
    }
}
`}</Code>
              <p><code>#[derive(sqlx::FromRow)]</code> associa as colunas aos campos de <code>TaskRow</code>. Ao chamar <code>into_task</code>, o código valida o ID da tarefa, o ID da lista, o nome e a descrição.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/save_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/save_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::{SaveTaskOutcome, TaskRepositoryError},
    domain::task::Task,
};

pub async fn save_task(
    database: &SqlitePool,
    task: &Task,
) -> Result<SaveTaskOutcome, TaskRepositoryError> {
    let description = task
        .description
        .as_ref()
        .map(|description| description.as_str());

    let result = sqlx::query(
        "INSERT INTO tasks (id, list_id, name, description)
         SELECT ?1, ?2, ?3, ?4
         WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2)",
    )
    .bind(task.id.to_string())
    .bind(task.list_id.to_string())
    .bind(task.name.as_str())
    .bind(description)
    .execute(database)
    .await?;

    if result.rows_affected() == 0 {
        Ok(SaveTaskOutcome::ListNotFound)
    } else {
        Ok(SaveTaskOutcome::Created)
    }
}
`}</Code>
              <p>O <code>INSERT ... WHERE EXISTS</code> grava somente se a lista existir no momento da operação. <code>rows_affected()</code> distingue a gravação da lista ausente. <code>bind(description)</code> passa <code>Option&lt;&amp;str&gt;</code> ao SQLx. <code>None</code> é gravado como <code>NULL</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/find_tasks_by_list.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/find_tasks_by_list.rs" checkpoint>{`use sqlx::{FromRow, Row, SqlitePool};

use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::TaskRepositoryError, domain::task::Task,
            infra::repositories::sqlite::task_row::TaskRow,
        },
    },
    shared::pagination::Pagination,
};

pub const SQL: &str =
    "SELECT tasks_page.id, tasks_page.list_id, tasks_page.name, tasks_page.description
             FROM lists
             LEFT JOIN (
                 SELECT id, list_id, name, description FROM tasks
                 WHERE list_id = ?1
                 ORDER BY name, id LIMIT ?2 OFFSET ?3
             ) AS tasks_page ON tasks_page.list_id = lists.id
             WHERE lists.id = ?1
             ORDER BY tasks_page.name, tasks_page.id";

pub async fn find_tasks_by_list(
    database: &SqlitePool,
    list_id: ListId,
    pagination: Pagination,
) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
    let rows = sqlx::query(SQL)
        .bind(list_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .fetch_all(database)
        .await?;
    let Some(first) = rows.first() else {
        return Ok(None);
    };

    // O LEFT JOIN mantém uma linha com campos nulos para uma lista sem tarefas.
    if first.try_get::<Option<String>, _>("id")?.is_none() {
        return Ok(Some(Vec::new()));
    }

    rows.into_iter()
        .map(|row| TaskRow::from_row(&row)?.into_task())
        .collect::<Result<Vec<_>, _>>()
        .map(Some)
}
`}</Code>
              <p>A consulta responde a duas perguntas em um único comando SQL. A lista existe? Quais tarefas pertencem a esta página? Uma consulta que parte apenas de <code>tasks</code> devolveria zero linhas tanto para uma lista inexistente quanto para uma página vazia. O contrato do repositório precisa distinguir esses casos.</p>
              <ol>
                <li><strong>Encontre a lista.</strong> O <code>FROM lists</code> faz da lista a origem da consulta, e o <code>WHERE lists.id = ?1</code> seleciona a lista pedida. Se o ID não existir, a consulta devolve zero linhas.</li>
                <li><strong>Monte a página de tarefas.</strong> A subconsulta, chamada <code>tasks_page</code>, usa o mesmo ID em <code>WHERE list_id = ?1</code> para selecionar só as tarefas daquela lista. <code>ORDER BY name, id</code> ordena primeiro pelo nome e desempata pelo ID. Sobre essa ordem, <code>OFFSET ?3</code> indica quantas tarefas pular e <code>LIMIT ?2</code> indica quantas buscar. O segundo <code>ORDER BY</code>, fora da subconsulta, garante a ordem das linhas entregues ao Rust.</li>
                <li><strong>Preserve a lista quando a página estiver vazia.</strong> O <code>LEFT JOIN</code> associa a página à lista pela igualdade <code>tasks_page.list_id = lists.id</code>. Se a lista existir mas a subconsulta não devolver tarefas, o banco preserva a linha da lista e preenche as colunas de <code>tasks_page</code> com <code>NULL</code>. Isso acontece tanto quando a lista está vazia quanto quando o deslocamento já passou da última tarefa.</li>
              </ol>
              <p>Por exemplo, com <code>limit=2</code> e <code>offset=1</code>, o Rust liga o ID a <code>?1</code>, <code>3</code> a <code>?2</code> e <code>1</code> a <code>?3</code>. A consulta pula a primeira tarefa e tenta buscar três. Se a terceira vier, <code>Page::from_fetched</code> marca <code>has_more</code> e entrega só as duas tarefas pedidas. Assim, a mesma consulta sinaliza se há uma próxima página.</p>
              <p>No Rust, <code>fetch_all</code> devolve um vetor de linhas. Um vetor vazio vira <code>Ok(None)</code>, o sinal de lista ausente. <code>try_get::&lt;Option&lt;String&gt;, _&gt;("id")</code> lê pelo nome a coluna <code>tasks_page.id</code>. Se essa coluna vier como <code>NULL</code>, a lista existe e o retorno é <code>Ok(Some(Vec::new()))</code>.</p>
              <p>Quando há tarefas, <code>TaskRow::from_row(&amp;row)</code> mapeia as colunas para a struct, e <code>into_task()</code> reconstrói a entidade. O <code>collect</code> reúne todas as tarefas ou devolve o primeiro erro.</p>
              <p>O índice <code>tasks_list_name_id_idx</code> segue a combinação usada pela subconsulta. Ele começa com <code>list_id</code> para localizar as tarefas da lista e continua com <code>name</code> e <code>id</code> para a ordenação. Mais adiante, o teste de <code>query_plans.rs</code> verifica se o SQLite escolhe esse índice no cenário exercitado.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "sql_parameters", "fallible_conversion", "map_err", "option", "sql_order", "pagination", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com a gravação e a consulta prontas, implemente a atualização e a exclusão. Por último, conecte as operações à implementação de <code>TaskRepository</code>.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/update_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::TaskRepositoryError,
    domain::{task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
    infra::repositories::sqlite::task_row::TaskRow,
};

pub async fn update_task(
    database: &SqlitePool,
    id: TaskId,
    name: &TaskName,
    description: Option<&TaskDescription>,
) -> Result<Option<Task>, TaskRepositoryError> {
    let mut transaction = database.begin().await?;
    let description = description.map(TaskDescription::as_str);

    let row = sqlx::query_as::<_, TaskRow>(
        "UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind(description)
    .bind(id.to_string())
    .fetch_optional(&mut *transaction)
    .await?;

    // Valide a tarefa retornada antes de confirmar a atualização.
    let updated = row.map(TaskRow::into_task).transpose()?;
    transaction.commit().await?;
    Ok(updated)
}
`}</Code>
              <p>A função só confirma a alteração depois de conferir se a linha devolvida pelo banco pode ser reconstruída como uma <code>Task</code> válida.</p>
              <p>A chamada <code>database.begin().await?</code> abre a transação. <code>fetch_optional(&amp;mut *transaction)</code> usa a conexão que pertence a ela. O <code>RETURNING</code> devolve os campos atualizados enquanto a mudança está pendente. Uma descrição <code>None</code> é enviada como <code>NULL</code> por <code>bind</code>.</p>
              <p><code>fetch_optional</code> devolve <code>None</code> se nenhum ID corresponder à consulta. Se houver uma linha, o SQLx mapeia suas colunas para <code>TaskRow</code>. <code>map(TaskRow::into_task)</code> chama a validação do domínio apenas nesse caso.</p>
              <p><code>transpose()</code> troca <code>Option&lt;Result&lt;Task, TaskRepositoryError&gt;&gt;</code> por <code>Result&lt;Option&lt;Task&gt;, TaskRepositoryError&gt;</code>. Assim, o <code>?</code> pode tratar o resultado de três maneiras.</p>
              <ul>
                <li><code>None</code> vira <code>Ok(None)</code>. O <code>?</code> extrai <code>None</code> e a função continua.</li>
                <li><code>Some(Ok(task))</code> vira <code>Ok(Some(task))</code>. O <code>?</code> extrai <code>Some(task)</code> e a função continua.</li>
                <li><code>Some(Err(erro))</code> vira <code>Err(erro)</code>. O <code>?</code> encerra a função antes de chegar ao <code>commit()</code>.</li>
              </ul>
              <p><strong>Confirme a atualização.</strong> <code>transaction.commit().await?</code> confirma a mudança no banco. Se nenhum ID corresponder, a transação termina sem alterar linhas e a função devolve <code>Ok(None)</code>. Se a confirmação falhar, o <code>?</code> propaga o erro.</p>
              <p><strong>Veja por que o nome antigo é preservado.</strong> No teste de rollback desta aula, o ID da lista existe no banco, mas seu texto não é um UUID válido. O SQL chega a atualizar o nome da tarefa para <code>"Nome novo"</code>. Ao reconstruir a tarefa, <code>into_task()</code> falha ao interpretar o ID da lista. A função retorna o erro com a transação ainda aberta, e o SQLx solicita um rollback ao descartá-la. Isso desfaz o <code>UPDATE</code> pendente, por isso a consulta do teste ainda encontra o nome antigo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/delete_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
    domain::task_id::TaskId,
};

pub async fn delete_task(
    database: &SqlitePool,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let result = sqlx::query("DELETE FROM tasks WHERE id = ?1")
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
`}</Code>
              <p>O <code>DELETE</code> usa o ID como parâmetro. A contagem de linhas afetadas distingue a remoção de uma tarefa da tentativa de excluir um ID ausente.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{
                DeleteTaskOutcome, SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::sqlite::{
                delete_task::delete_task, find_tasks_by_list::find_tasks_by_list,
                save_task::save_task, update_task::update_task,
            },
        },
    },
    shared::pagination::Pagination,
};

#[derive(Clone)]
pub struct SqliteTaskRepository {
    database: SqlitePool,
}

impl SqliteTaskRepository {
    pub fn new(database: SqlitePool) -> Self {
        Self { database }
    }
}

impl TaskRepository for SqliteTaskRepository {
    async fn save(&self, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        save_task(&self.database, task).await
    }

    async fn find_by_list(
        &self,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        find_tasks_by_list(&self.database, list_id, pagination).await
    }

    async fn update(
        &self,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        update_task(&self.database, id, name, description).await
    }

    async fn delete(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        delete_task(&self.database, id).await
    }
}
`}</Code>
              <p>O adaptador guarda um <code>SqlitePool</code> e implementa <code>TaskRepository</code> delegando as quatro operações aos módulos SQL.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "sql_parameters", "sql_returning", "sql_transaction", "option", "enum_match", "trait", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com o repositório completo, prepare o banco em memória e teste a gravação, a consulta e o plano usado para paginar.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/infra/repositories/sqlite/tests
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/infra/repositories/sqlite/tests</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare os módulos dos testes e prepare as funções de apoio antes dos cenários.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>As declarações reúnem os testes de gravação, busca, plano de consulta, atualização e exclusão, além do apoio usado pelos cenários.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/support.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
        },
    },
    infra::database::sqlite::connection::open_database,
};

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}

pub async fn saved_task(description: Option<&str>) -> (SqlitePool, Task) {
    let database = test_database().await;
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).unwrap(),
    };
    SqliteListRepository::new(database.clone())
        .save(&list)
        .await
        .expect("a lista de teste deveria ser salva");
    let task = Task {
        id: TaskId::new(),
        list_id: list.id,
        name: TaskName::try_from("Estudar Rust".to_string()).unwrap(),
        description: description.map(|text| TaskDescription::try_from(text.to_string()).unwrap()),
    };
    let outcome = SqliteTaskRepository::new(database.clone())
        .save(&task)
        .await
        .expect("a tarefa de teste deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (database, task)
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/saves.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/saves.rs" checkpoint>{`use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            domain::list_id::ListId,
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::{
                sqlite_task_repository::SqliteTaskRepository,
                tests::support::{saved_task, test_database},
            },
        },
    },
    infra::database::sqlite::error::{QueryFailure, classify},
};

#[tokio::test]
async fn saving_duplicate_task_remains_a_constraint_error() {
    let (database, task) = saved_task(Some("Descrição original")).await;
    let repository = SqliteTaskRepository::new(database);

    assert!(matches!(
        repository.save(&task).await,
        Err(TaskRepositoryError::ConstraintViolation)
    ));

    let tasks = repository
        .find_by_list(task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].description, task.description);
}

#[tokio::test]
async fn creating_task_after_list_deletion_returns_list_not_found() {
    let (database, task) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    let repository = SqliteTaskRepository::new(database.clone());

    assert_eq!(
        lists
            .delete(task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let result = repository
        .save(&Task {
            id: TaskId::new(),
            list_id: task.list_id,
            name: TaskName::try_from("Nova tarefa".to_string()).unwrap(),
            description: None,
        })
        .await
        .expect("a gravação condicional deveria funcionar");
    assert_eq!(result, SaveTaskOutcome::ListNotFound);
    let tasks = SqliteTaskRepository::new(database)
        .find_by_list(task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar");
    assert!(tasks.is_none());
}

#[tokio::test]
async fn foreign_key_still_rejects_direct_insert_without_list() {
    let database = test_database().await;

    let result = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
        .bind(TaskId::new().to_string())
        .bind(ListId::new().to_string())
        .bind("Estudar")
        .execute(&database)
        .await;

    assert!(
        result
            .as_ref()
            .is_err_and(|error| matches!(classify(error), QueryFailure::Constraint))
    );
}

#[tokio::test]
async fn saves_task_with_description() {
    check_saved_description(Some("Ler sobre ownership\\nFazer exercícios")).await;
}

#[tokio::test]
async fn saves_task_without_description() {
    check_saved_description(None).await;
}

#[tokio::test]
async fn save_reports_missing_list_without_inserting_task() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database.clone());
    let task = Task {
        id: TaskId::new(),
        list_id: ListId::new(),
        name: TaskName::try_from("Estudar".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    assert_eq!(
        repository
            .save(&task)
            .await
            .expect("a gravação condicional deveria funcionar"),
        SaveTaskOutcome::ListNotFound
    );
    assert!(
        repository
            .find_by_list(task.list_id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&database)
        .await
        .unwrap();
    assert_eq!(count, 0);
}

async fn check_saved_description(description: Option<&str>) {
    let (database, task) = saved_task(description).await;
    let (name, list_id, saved): (String, String, Option<String>) =
        sqlx::query_as("SELECT name, list_id, description FROM tasks WHERE id = ?1")
            .bind(task.id.to_string())
            .fetch_one(&database)
            .await
            .expect("a consulta deveria funcionar");
    assert_eq!(name, "Estudar Rust");
    assert_eq!(list_id, task.list_id.to_string());
    assert_eq!(saved.as_deref(), description);
}
`}</Code>
              <p>Os testes conferem o valor gravado da descrição, a rejeição de IDs duplicados e o comportamento quando a lista pai está ausente. Uma inserção SQL direta verifica que a chave estrangeira também protege a base.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/queries.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/queries.rs" checkpoint>{`use crate::features::{
    list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
    },
    task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::sqlite::{
            sqlite_task_repository::SqliteTaskRepository,
            tests::support::{saved_task, test_database},
        },
    },
};

async fn check_description_roundtrip(description: Option<&str>) {
    let (database, saved) = saved_task(description).await;
    let repository = SqliteTaskRepository::new(database);
    let tasks = repository
        .find_by_list(saved.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");

    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].id, saved.id);
    assert_eq!(tasks[0].list_id, saved.list_id);
    assert_eq!(tasks[0].name, saved.name);
    assert_eq!(tasks[0].description, saved.description);
}

#[tokio::test]
async fn reads_description() {
    check_description_roundtrip(Some("Descrição\\ncom duas linhas")).await;
}

#[tokio::test]
async fn reads_absent_description() {
    check_description_roundtrip(None).await;
}

#[tokio::test]
async fn excludes_tasks_from_other_lists() {
    let (database, first) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome deveria ser válido"),
    };
    lists
        .save(&other)
        .await
        .expect("a outra lista deveria ser salva");
    let tasks = SqliteTaskRepository::new(database);
    let outcome = tasks
        .save(&Task {
            id: TaskId::new(),
            list_id: other.id,
            name: TaskName::try_from("Comprar pão".to_string()).expect("o nome deveria ser válido"),
            description: None,
        })
        .await
        .expect("a outra tarefa deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);

    let found = tasks
        .find_by_list(first.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(found.len(), 1);
    assert_eq!(found[0].id, first.id);
}

#[tokio::test]
async fn existing_list_without_tasks_returns_empty() {
    let database = test_database().await;
    let lists = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).expect("o nome deveria ser válido"),
    };
    lists.save(&list).await.expect("a lista deveria ser salva");
    let repository = SqliteTaskRepository::new(database.clone());
    let found = repository
        .find_by_list(list.id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista vazia deveria existir");
    assert!(found.is_empty());
}

#[tokio::test]
async fn missing_list_returns_none() {
    let database = test_database().await;
    let id = ListId::new();
    let repository = SqliteTaskRepository::new(database.clone());
    assert!(
        repository
            .find_by_list(id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn reads_all_tasks_in_name_order() {
    let (database, original) = saved_task(None).await;
    let repository = SqliteTaskRepository::new(database);
    for name in ["Zoologia", "Álgebra", "Anatomia"] {
        let outcome = repository
            .save(&Task {
                id: TaskId::new(),
                list_id: original.list_id,
                name: TaskName::try_from(name.to_string()).expect("o nome deveria ser válido"),
                description: None,
            })
            .await
            .expect("a tarefa deveria ser salva");
        assert_eq!(outcome, SaveTaskOutcome::Created);
    }

    let found = repository
        .find_by_list(original.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    let names: Vec<_> = found.iter().map(|task| task.name.as_str()).collect();
    assert_eq!(names, ["Anatomia", "Estudar Rust", "Zoologia", "Álgebra"]);
}

#[tokio::test]
async fn deleted_list_returns_none_instead_of_empty_tasks() {
    let (database, original) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(original.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let repository = SqliteTaskRepository::new(database);
    assert!(
        repository
            .find_by_list(original.list_id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn rejects_stored_description_above_domain_limit() {
    let (database, task) = saved_task(None).await;
    sqlx::query("UPDATE tasks SET description = ?1 WHERE id = ?2")
        .bind("a".repeat(TaskDescription::MAX_LENGTH + 1))
        .bind(task.id.to_string())
        .execute(&database)
        .await
        .expect("o registro inválido de teste deveria ser preparado");

    let error = SqliteTaskRepository::new(database)
        .find_by_list(task.list_id, Default::default())
        .await
        .expect_err("a descrição inválida deveria impedir a reconstrução da tarefa");
    assert!(matches!(&error, TaskRepositoryError::Persistence));
}
`}</Code>
              <p>Os cenários conferem a ordenação, o isolamento entre listas e a conversão da descrição. Eles também distinguem uma lista vazia de uma lista ausente e verificam a rejeição de dados armazenados que violem o domínio.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/query_plans.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/query_plans.rs" checkpoint>{`use crate::features::task::infra::repositories::sqlite::{
    find_tasks_by_list::SQL, tests::support::test_database,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é uma constante do repositório, sem dados externos.
    let statement = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows: Vec<(i64, i64, i64, String)> = sqlx::query_as(statement)
        .bind("list-id")
        .bind(51)
        .bind(100)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows.into_iter().map(|(_, _, _, detail)| detail).collect();
    let plan = details.join(
        "
",
    );
    assert!(plan.contains("tasks_list_name_id_idx"), "{plan}");
}
`}</Code>
              <p><code>EXPLAIN QUERY PLAN</code> examina a consulta que o repositório usa. <code>AssertSqlSafe</code> recebe apenas o prefixo fixo e a constante <code>SQL</code>. Os valores entram com <code>bind</code>. O teste lê a quarta coluna, <code>detail</code>, e procura o índice <code>tasks_list_name_id_idx</code> no plano.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sql_index", "sql_order", "pagination", "foreign_key", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Use o mesmo banco de teste para conferir a atualização seletiva, o rollback e a exclusão de tarefas.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/updates.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/updates.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
    domain::{task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
    infra::repositories::sqlite::{
        sqlite_task_repository::SqliteTaskRepository,
        tests::support::{saved_task, test_database},
    },
};

async fn check_update(description: Option<&str>) {
    let (database, original) = saved_task(Some("Descrição anterior")).await;
    let repository = SqliteTaskRepository::new(database.clone());
    let other = Task {
        id: TaskId::new(),
        list_id: original.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).unwrap(),
        description: None,
    };
    assert_eq!(
        repository.save(&other).await.unwrap(),
        SaveTaskOutcome::Created
    );
    let name = TaskName::try_from("Revisar Rust".to_string()).unwrap();
    let new_description =
        description.map(|text| TaskDescription::try_from(text.to_string()).unwrap());
    let updated = repository
        .update(original.id, &name, new_description.as_ref())
        .await
        .expect("a atualização deveria funcionar")
        .expect("a tarefa deveria existir");

    assert_eq!(updated.id, original.id);
    assert_eq!(updated.list_id, original.list_id);
    assert_eq!(updated.name.as_str(), "Revisar Rust");
    assert_eq!(
        updated.description.as_ref().map(|value| value.as_str()),
        description
    );

    let repository = SqliteTaskRepository::new(database);
    let saved = repository
        .find_by_list(original.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(saved.len(), 2);
    let stored = saved
        .iter()
        .find(|task| task.id == original.id)
        .expect("a tarefa atualizada deveria existir");
    assert_eq!(stored.list_id, original.list_id);
    assert_eq!(stored.name, updated.name);
    assert_eq!(stored.description, updated.description);
    let preserved = saved
        .iter()
        .find(|task| task.id == other.id)
        .expect("a outra tarefa deveria existir");
    assert_eq!(preserved.name, other.name);
    assert_eq!(preserved.description, other.description);
}

#[tokio::test]
async fn updates_name_and_description() {
    check_update(Some("Nova descrição")).await;
}

#[tokio::test]
async fn removes_description() {
    check_update(None).await;
}

#[tokio::test]
async fn missing_task_returns_none() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);
    let name = TaskName::try_from("Nome".to_string()).unwrap();
    let updated = repository
        .update(TaskId::new(), &name, None)
        .await
        .expect("a atualização de ID inexistente deveria retornar sem erro");
    assert!(updated.is_none());
}

#[tokio::test]
async fn rolls_back_update_when_the_returned_task_is_invalid() {
    let (database, original) = saved_task(None).await;
    // A chave estrangeira existe no SQL, mas o ID não é um UUID do domínio.
    sqlx::query("INSERT INTO lists (id, name) VALUES ('invalid-id', 'Lista de teste')")
        .execute(&database)
        .await
        .unwrap();
    sqlx::query("UPDATE tasks SET list_id = 'invalid-id' WHERE id = ?1")
        .bind(original.id.to_string())
        .execute(&database)
        .await
        .unwrap();

    let repository = SqliteTaskRepository::new(database.clone());
    let name = TaskName::try_from("Nome novo".to_string()).unwrap();
    let result = repository.update(original.id, &name, None).await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));

    let name: String = sqlx::query_scalar("SELECT name FROM tasks WHERE id = ?1")
        .bind(original.id.to_string())
        .fetch_one(&database)
        .await
        .unwrap();
    assert_eq!(name, original.name.as_str());
}
`}</Code>
              <p>Os testes verificam a alteração e a remoção da descrição, além do retorno para IDs ausentes. O cenário de rollback força uma conversão inválida após o <code>UPDATE</code> e confere que o dado antigo continua no banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/deletes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/deletes.rs" checkpoint>{`use crate::features::{
    list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
    },
    task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, SaveTaskOutcome, TaskRepository},
        domain::{task::Task, task_id::TaskId, task_name::TaskName},
        infra::repositories::sqlite::{
            sqlite_task_repository::SqliteTaskRepository,
            tests::support::{saved_task, test_database},
        },
    },
};

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let (database, first) = saved_task(None).await;
    let repository = SqliteTaskRepository::new(database.clone());
    let second = Task {
        id: TaskId::new(),
        list_id: first.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    let outcome = repository
        .save(&second)
        .await
        .expect("a outra tarefa deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);

    assert_eq!(
        repository
            .delete(first.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteTaskOutcome::Deleted
    );

    assert_eq!(
        repository.delete(first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let remaining = repository
        .find_by_list(first.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(remaining.len(), 1);
    assert_eq!(remaining[0].id, second.id);

    let lists = SqliteListRepository::new(database);
    assert!(
        lists
            .find_by_id(first.list_id)
            .await
            .expect("a consulta da lista deveria funcionar")
            .is_some()
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);
    assert_eq!(
        repository
            .delete(TaskId::new())
            .await
            .expect("a exclusão de ID inexistente deveria retornar sem erro"),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn deleting_list_cascades_to_tasks() {
    let (database, task) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );
    let rows = sqlx::query("SELECT id FROM tasks")
        .fetch_all(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert!(rows.is_empty());
}
`}</Code>
              <p>A suíte verifica que excluir uma tarefa mantém a lista e as demais tarefas. Também cobre um ID ausente e confirma que excluir a lista remove suas tarefas em cascata.</p>
            </Subchapter>
            <Glossary terms={["sql_transaction", "sql_parameters", "memory_db", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 102 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter8}>
            <p>A árvore destaca os arquivos criados ou substituídos nesta aula. Mantenha os demais arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
└── src/
    ├── features/
    │   └── task/
    │       ├── infra/
    │       │   ├── mod.rs
    │       │   └── repositories/
    │       │       ├── mod.rs
    │       │       └── sqlite/
    │       │           ├── delete_task.rs
    │       │           ├── error.rs
    │       │           ├── find_tasks_by_list.rs
    │       │           ├── mod.rs
    │       │           ├── save_task.rs
    │       │           ├── task_row.rs
    │       │           ├── tests/
    │       │           │   ├── deletes.rs
    │       │           │   ├── mod.rs
    │       │           │   ├── queries.rs
    │       │           │   ├── query_plans.rs
    │       │           │   ├── saves.rs
    │       │           │   ├── support.rs
    │       │           │   └── updates.rs
    │       │           ├── sqlite_task_repository.rs
    │       │           └── update_task.rs
    │       └── mod.rs
    └── infra/
        └── database/
            └── sqlite/
                ├── connection.rs
                ├── migrations/
                │   ├── 0003_create_tasks.sql
                │   └── 0004_index_tasks.sql
                ├── mod.rs
                └── tests.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter9}>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
