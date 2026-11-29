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
  chapter5: { id: "teste-gravacao-e-consulta-no-turso", title: "6. Teste gravação e consulta no Turso" },
  chapter6: { id: "teste-atualizacao-exclusao-e-reabertura", title: "7. Teste atualização e exclusão de tarefas" },
  chapter7: { id: "confira-esta-versao", title: "8. Confira esta versão" },
  chapter8: { id: "confira-os-arquivos-da-aula", title: "9. Confira os arquivos da aula" },
  chapter9: { id: "confira-sua-compreensao", title: "10. Confira sua compreensão" },
}

export default function TaskTursoLesson() {
  const { lesson, total, pagination } = getLessonPage("08-task-turso")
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
            <Subchapter title={<code>src/infra/database/turso/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/mod.rs" checkpoint>{`pub mod connection;
pub mod error;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>connection</code> e <code>error</code> continuam públicos. O novo módulo <code>tests</code> verifica a infraestrutura compartilhada do banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/migrations/0003_create_tasks.sql</code>}>
              <Code language="sql" path="src/infra/database/turso/migrations/0003_create_tasks.sql" checkpoint>{`CREATE TABLE IF NOT EXISTS tasks (
 id TEXT PRIMARY KEY NOT NULL,
 list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
 name TEXT NOT NULL,
 description TEXT
);
`}</Code>
              <p>Cada tarefa guarda a chave da lista em list_id. A restrição impede referências a listas inexistentes.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/migrations/0004_index_tasks.sql</code>}>
              <Code language="sql" path="src/infra/database/turso/migrations/0004_index_tasks.sql" checkpoint>{`CREATE INDEX IF NOT EXISTS tasks_list_name_id_idx ON tasks(list_id, name, id);
`}</Code>
              <p>O índice acompanha os campos usados para filtrar ou ordenar a página.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/connection.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/connection.rs" checkpoint>{`use toasty::{Connection, Db, Error, sql};

pub async fn open_database(path: &str) -> Result<Db, Error> {
    let database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await?;
    let mut connection = connect(&database).await?;

    for statement in [
        include_str!("migrations/0001_create_lists.sql"),
        include_str!("migrations/0002_index_lists.sql"),
        include_str!("migrations/0003_create_tasks.sql"),
        include_str!("migrations/0004_index_tasks.sql"),
    ] {
        sql::statement(statement).exec(&mut connection).await?;
    }

    Ok(database)
}

pub async fn connect(database: &Db) -> Result<Connection, Error> {
    let mut connection = database.connection().await?;
    sql::statement("PRAGMA foreign_keys = ON")
        .exec(&mut connection)
        .await?;
    Ok(connection)
}
`}</Code>
              <p>open_database registra os modelos e executa os scripts SQL. O helper connect habilita as chaves estrangeiras sempre que obtém uma conexão para executar uma operação.</p>
            </Subchapter>
            <Glossary terms={["modules", "sql_schema", "sql_index", "foreign_key", "include_str", "toasty", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.databaseTests}>
            <p>Antes de implementar o repositório de tarefas, teste as migrações e a conexão global. A suíte verifica se é possível migrar um banco antigo, reabrir o arquivo preservando os dados e rejeitar tarefas órfãs.</p>
            <Subchapter title={<code>src/infra/database/turso/tests.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/tests.rs" checkpoint>{`use toasty::sql;

use std::path::PathBuf;

use crate::infra::database::turso::connection::{connect, open_database};
use toasty::Db;
use uuid::Uuid;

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
        let database = Db::builder()
            .connect(&format!("turso:{path}"))
            .await
            .unwrap();
        let mut connection = connect(&database).await.unwrap();
        sql::statement(include_str!("migrations/0001_create_lists.sql"))
            .exec(&mut connection)
            .await
            .unwrap();
        sql::statement("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Já existente")
            .exec(&mut connection)
            .await
            .unwrap();
    }

    let database = open_database(&path)
        .await
        .expect("o banco antigo deveria ser inicializado");
    let mut connection = connect(&database).await.unwrap();
    let rows = sql::query("SELECT id, name FROM lists")
        .exec(&mut connection)
        .await
        .unwrap();
    let row = rows
        .first()
        .expect("a lista antiga deveria ser preservada")
        .as_record_unwrap();
    assert_eq!(row[0].as_str().unwrap(), list_id);
    assert_eq!(row[1].as_str().unwrap(), "Já existente");
    assert_eq!(rows.len(), 1);

    sql::statement("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, NULL)")
        .bind(Uuid::new_v4().to_string())
        .bind(list_id)
        .bind("Estudar".to_string())
        .exec(&mut connection)
        .await
        .expect("a migração deveria disponibilizar a tabela de tarefas");
}

#[tokio::test]
async fn reopening_database_preserves_lists_and_tasks() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    let task_id = Uuid::new_v4().to_string();
    {
        let database = open_database(&path).await.unwrap();
        let mut connection = connect(&database).await.unwrap();
        sql::statement("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Escola")
            .exec(&mut connection)
            .await
            .unwrap();
        sql::statement(
            "INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(task_id.as_str())
        .bind(list_id.as_str())
        .bind("Estudar")
        .bind("Descrição persistida")
        .exec(&mut connection)
        .await
        .unwrap();
    }

    for reopening in 1..=2 {
        let database = open_database(&path)
            .await
            .expect("o banco deveria reabrir sem repetir ou apagar dados");
        let mut connection = connect(&database).await.unwrap();
        let rows = sql::query(
            "SELECT lists.id, lists.name, tasks.id, tasks.name, tasks.description
             FROM lists JOIN tasks ON tasks.list_id = lists.id",
        )
        .exec(&mut connection)
        .await
        .unwrap();
        let row = rows
            .first()
            .expect("a lista e a tarefa deveriam continuar relacionadas")
            .as_record_unwrap();
        assert_eq!(row[0].as_str().unwrap(), list_id, "reabertura {reopening}");
        assert_eq!(row[1].as_str().unwrap(), "Escola");
        assert_eq!(row[2].as_str().unwrap(), task_id);
        assert_eq!(row[3].as_str().unwrap(), "Estudar");
        assert_eq!(row[4].as_str().unwrap(), "Descrição persistida");
        assert_eq!(
            rows.len(),
            1,
            "a reabertura não deveria duplicar os registros"
        );
    }
}

#[tokio::test]
async fn each_connection_rejects_tasks_without_an_existing_list() {
    let database = open_database(":memory:").await.unwrap();
    let mut first = connect(&database).await.unwrap();
    let mut second = connect(&database).await.unwrap();
    for connection in [&mut first, &mut second] {
        let result = sql::statement("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
            .bind(Uuid::new_v4().to_string())
            .bind(Uuid::new_v4().to_string())
            .bind("Órfã".to_string())
            .exec(connection)
            .await;
        assert!(
            result
                .as_ref()
                .is_err_and(crate::infra::database::turso::error::is_constraint),
            "cada conexão deveria aplicar a chave estrangeira: {result:?}"
        );
    }
    let rows = sql::query("SELECT COUNT(*) FROM tasks")
        .exec(&mut first)
        .await
        .unwrap();
    assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::I64(0));
}
`}</Code>
              <p>Os testes com arquivo temporário verificam a migração de uma base antiga e a reabertura sem perda de dados. Outro teste usa duas conexões e tenta inserir uma tarefa com <code>list_id</code> inexistente em ambas para conferir que a chave estrangeira vale em cada conexão.</p>
            </Subchapter>
            <Subchapter title="Rode os testes do banco">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`cargo test infra::database::turso::tests
`}</Code>
              <p>O filtro roda os testes de conexão e migração sem incluir a suíte dos repositórios.</p>
            </Subchapter>
            <p>O resultado esperado é de 3 testes aprovados.</p>
            <Glossary terms={["toasty", "sql_schema", "foreign_key", "tokio", "tests", "unwrap", "uuid"]} />
          </Chapter>
          <Chapter {...chapters.chapter1}>
            <p>Com a conexão e o esquema atualizados, prepare o repositório de tarefas. Os próximos arquivos pertencem à infraestrutura da feature.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/infra/repositories/turso
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/infra/repositories/turso</code> e cria as pastas pais que estiverem faltando.</p>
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
              <Code language="rust" path="src/features/task/infra/repositories/mod.rs" checkpoint>{`pub mod turso;
`}</Code>
              <p>A declaração <code>turso</code> dá acesso à implementação de persistência adotada para tarefas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/mod.rs" checkpoint>{`mod delete_task;
mod error;
mod find_tasks_by_list;
mod save_task;
mod task_row;
mod update_task;

pub mod turso_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Os detalhes de SQL, erros e mapeamento de linhas ficam privados. O adaptador <code>turso_task_repository</code> fica público e a suíte só é declarada durante os testes.</p>
            </Subchapter>
            <p>Com <code>mod error;</code> declarado, implemente a conversão de erros antes de escrever as operações que executam SQL.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/error.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/error.rs" checkpoint>{`use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::database::turso::error::is_constraint,
};

impl From<toasty::Error> for TaskRepositoryError {
    fn from(error: toasty::Error) -> Self {
        if error.is_serialization_failure() {
            Self::Busy
        } else if is_constraint(&error) {
            Self::ConstraintViolation
        } else {
            Self::Persistence
        }
    }
}
`}</Code>
              <p><code>From&lt;toasty::Error&gt;</code> traduz falhas do driver em <code>TaskRepositoryError</code>. Assim, se uma conexão ou instrução SQL devolver <code>Err(toasty::Error)</code>, o <code>?</code> usa essa conversão antes de retornar <code>Err(TaskRepositoryError)</code>. As funções de gravação e consulta dependem dessa implementação.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules", "toasty", "error_source", "from_into", "question_mark", "result"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com a conversão de erros pronta, comece por <code>TaskRow</code>, que reconstrói a entidade a partir do banco. Depois use o modelo na gravação e na consulta por lista. A gravação confere a existência da lista no mesmo comando SQL.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/task_row.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/task_row.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
};

#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub struct TaskRow {
    #[key]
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
              <p>A reconstrução valida o ID da tarefa, o ID da lista, o nome e a descrição que vieram do banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/save_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/save_task.rs" checkpoint>{`use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepositoryError},
        domain::task::Task,
    },
    infra::database::turso::connection::connect,
};

use toasty::{Db, schema::db::Type, sql};

pub async fn save_task(database: &Db, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let description = task
        .description
        .as_ref()
        .map(|description| description.as_str());

    let inserted = sql::statement(
        "INSERT INTO tasks (id, list_id, name, description)
         SELECT ?1, ?2, ?3, ?4
         WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2)",
    )
    .bind(task.id.to_string())
    .bind(task.list_id.to_string())
    .bind(task.name.as_str())
    .bind_typed(description, Type::Text)
    .exec(&mut connection)
    .await?;

    if inserted == 0 {
        Ok(SaveTaskOutcome::ListNotFound)
    } else {
        Ok(SaveTaskOutcome::Created)
    }
}
`}</Code>
              <p>O INSERT com WHERE EXISTS grava somente se a lista existir no momento da operação. A contagem de linhas distingue a gravação da lista ausente.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/find_tasks_by_list.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/find_tasks_by_list.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::TaskRepositoryError, domain::task::Task,
            infra::repositories::turso::task_row::TaskRow,
        },
    },
    infra::database::turso::connection::connect,
    shared::pagination::Pagination,
};

use toasty::{Db, schema::Load, sql, stmt::Value};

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
    database: &Db,
    list_id: ListId,
    pagination: Pagination,
) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let rows = sql::query(SQL)
        .bind(list_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .exec(&mut connection)
        .await?;
    let Some(first) = rows.first() else {
        return Ok(None);
    };

    // O LEFT JOIN mantém uma linha com campos nulos para uma lista sem tarefas.
    if first.as_record().and_then(|row| row.first()) == Some(&Value::Null) {
        return Ok(Some(Vec::new()));
    }

    rows.into_iter()
        .map(|row| TaskRow::load(row)?.into_task())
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
              <p>No Rust, zero linhas viram <code>Ok(None)</code>, o sinal de lista ausente. Se o primeiro campo da primeira linha for <code>NULL</code>, o retorno é <code>Ok(Some(Vec::new()))</code>. Esse campo é <code>tasks_page.id</code>, escolhido porque uma tarefa real sempre tem ID, mesmo quando sua descrição é nula. Quando há tarefas de fato, cada linha é convertida em <code>Task</code>. O <code>collect</code> reúne as tarefas ou devolve o erro da primeira conversão que falhar.</p>
              <p>O índice <code>tasks_list_name_id_idx</code> segue a combinação usada pela subconsulta. Ele começa com <code>list_id</code> para localizar as tarefas da lista e continua com <code>name</code> e <code>id</code> para a ordenação. Mais adiante, o teste de <code>query_plans.rs</code> verifica se o Turso escolhe esse índice no cenário exercitado.</p>
            </Subchapter>
            <Glossary terms={["toasty", "sql_parameters", "fallible_conversion", "map_err", "option", "sql_order", "pagination", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com a gravação e a consulta prontas, implemente a atualização e a exclusão. Por último, conecte as operações à implementação de <code>TaskRepository</code>.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/update_task.rs" checkpoint>{`use crate::{
    features::task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::turso::task_row::TaskRow,
    },
    infra::database::turso::connection::connect,
};
use toasty::{
    Db,
    schema::{Load, db::Type},
    sql,
};

pub async fn update_task(
    database: &Db,
    id: TaskId,
    name: &TaskName,
    description: Option<&TaskDescription>,
) -> Result<Option<Task>, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let mut transaction = connection.transaction().await?;
    let description = description.map(TaskDescription::as_str);

    let rows = sql::query(
        "UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind_typed(description, Type::Text)
    .bind(id.to_string())
    .exec(&mut transaction)
    .await?;

    // Valide a tarefa retornada antes de confirmar a atualização.
    let updated = rows
        .into_iter()
        .next()
        .map(|row| TaskRow::load(row)?.into_task())
        .transpose()?;
    transaction.commit().await?;
    Ok(updated)
}
`}</Code>
              <p>A função só confirma a alteração depois de conferir se a linha devolvida pelo banco pode ser reconstruída como uma <code>Task</code> válida.</p>
              <p><strong>Abra a transação.</strong> <code>connection.transaction().await?</code> inicia uma transação e propaga o erro se ela não puder ser aberta. O <code>UPDATE</code> roda dentro dela porque <code>exec</code> recebe <code>&amp;mut transaction</code>. O <code>RETURNING</code> devolve os campos atualizados enquanto a mudança ainda está pendente.</p>
              <p><strong>Separe a ausência de uma falha.</strong> <code>next()</code> devolve <code>None</code> se nenhum ID corresponder à consulta. Se houver uma linha, <code>map</code> tenta carregá-la com <code>TaskRow::load</code> e convertê-la em <code>Task</code> com <code>into_task()</code>. Como essa conversão pode falhar, o tipo após o <code>map</code> é <code>Option&lt;Result&lt;Task, TaskRepositoryError&gt;&gt;</code>. O <code>transpose()</code> passa o <code>Result</code> para fora, produzindo <code>Result&lt;Option&lt;Task&gt;, TaskRepositoryError&gt;</code>.</p>
              <ul>
                <li><code>None</code> vira <code>Ok(None)</code>. O <code>?</code> extrai <code>None</code> e a função continua.</li>
                <li><code>Some(Ok(task))</code> vira <code>Ok(Some(task))</code>. O <code>?</code> extrai <code>Some(task)</code> e a função continua.</li>
                <li><code>Some(Err(erro))</code> vira <code>Err(erro)</code>. O <code>?</code> encerra a função antes de chegar ao <code>commit()</code>.</li>
              </ul>
              <p><strong>Confirme a atualização.</strong> <code>transaction.commit().await?</code> confirma a mudança no banco. Se nenhum ID corresponder, a transação termina sem alterar linhas e a função devolve <code>Ok(None)</code>. Se a confirmação falhar, o <code>?</code> propaga o erro.</p>
              <p><strong>Veja por que o nome antigo é preservado.</strong> No teste de rollback desta aula, o ID da lista existe no banco, mas seu texto não é um UUID válido. O SQL chega a atualizar o nome da tarefa para <code>"Nome novo"</code>. Ao reconstruir a tarefa, <code>into_task()</code> falha ao interpretar o ID da lista. A função retorna o erro com a transação ainda aberta, e o Toasty solicita um rollback ao descartá-la. Isso desfaz o <code>UPDATE</code> pendente, por isso a consulta do teste ainda encontra o nome antigo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/delete_task.rs" checkpoint>{`use crate::{
    features::task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
        domain::task_id::TaskId,
    },
    infra::database::turso::connection::connect,
};
use toasty::{Db, sql};

pub async fn delete_task(
    database: &Db,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let affected = sql::statement("DELETE FROM tasks WHERE id = ?1")
        .bind(id.to_string())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
`}</Code>
              <p>O <code>DELETE</code> usa o ID como parâmetro. A contagem de linhas afetadas distingue a remoção de uma tarefa da tentativa de excluir um ID ausente.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/turso_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{
                DeleteTaskOutcome, SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::turso::{
                delete_task::delete_task, find_tasks_by_list::find_tasks_by_list,
                save_task::save_task, update_task::update_task,
            },
        },
    },
    shared::pagination::Pagination,
};

use toasty::Db;

#[derive(Clone)]
pub struct TursoTaskRepository {
    database: Db,
}

impl TursoTaskRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}

impl TaskRepository for TursoTaskRepository {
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
              <p>O adaptador guarda um <code>Db</code> e implementa <code>TaskRepository</code> delegando as quatro operações aos módulos SQL.</p>
            </Subchapter>
            <Glossary terms={["toasty", "sql_parameters", "sql_returning", "sql_transaction", "option", "enum_match", "trait", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com o repositório completo, prepare o banco em memória e teste a gravação, a consulta e o plano usado para paginar.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/infra/repositories/turso/tests
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/infra/repositories/turso/tests</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare os módulos dos testes e prepare as funções de apoio antes dos cenários.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>As declarações reúnem os testes de gravação, busca, plano de consulta, atualização e exclusão, além do apoio usado pelos cenários.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/support.rs" checkpoint>{`use toasty::Db;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::turso::turso_list_repository::TursoListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::turso::turso_task_repository::TursoTaskRepository,
        },
    },
    infra::database::turso::connection::open_database,
};

pub async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}

pub async fn saved_task(description: Option<&str>) -> (Db, Task) {
    let database = test_database().await;
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).unwrap(),
    };
    TursoListRepository::new(database.clone())
        .save(&list)
        .await
        .expect("a lista de teste deveria ser salva");
    let task = Task {
        id: TaskId::new(),
        list_id: list.id,
        name: TaskName::try_from("Estudar Rust".to_string()).unwrap(),
        description: description.map(|text| TaskDescription::try_from(text.to_string()).unwrap()),
    };
    let outcome = TursoTaskRepository::new(database.clone())
        .save(&task)
        .await
        .expect("a tarefa de teste deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (database, task)
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/saves.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/saves.rs" checkpoint>{`use toasty::sql;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            domain::list_id::ListId,
            infra::repositories::turso::turso_list_repository::TursoListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::turso::{
                tests::support::{saved_task, test_database},
                turso_task_repository::TursoTaskRepository,
            },
        },
    },
    infra::database::turso::connection::connect,
};

#[tokio::test]
async fn saving_duplicate_task_remains_a_constraint_error() {
    let (database, task) = saved_task(Some("Descrição original")).await;
    let repository = TursoTaskRepository::new(database);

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
    let lists = TursoListRepository::new(database.clone());
    let repository = TursoTaskRepository::new(database.clone());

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
    let tasks = TursoTaskRepository::new(database)
        .find_by_list(task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar");
    assert!(tasks.is_none());
}

#[tokio::test]
async fn foreign_key_still_rejects_direct_insert_without_list() {
    let database = test_database().await;
    let mut connection = connect(&database).await.expect("a conexão deveria abrir");

    let result = sql::statement("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
        .bind(TaskId::new().to_string())
        .bind(ListId::new().to_string())
        .bind("Estudar")
        .exec(&mut connection)
        .await;

    assert!(
        result
            .as_ref()
            .is_err_and(crate::infra::database::turso::error::is_constraint)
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
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoTaskRepository::new(database);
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
    let rows = sql::query("SELECT COUNT(*) FROM tasks")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::I64(0));
}

async fn check_saved_description(description: Option<&str>) {
    let (database, task) = saved_task(description).await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query("SELECT name, list_id, description FROM tasks WHERE id = ?1")
        .bind(task.id.to_string())
        .exec(&mut connection)
        .await
        .expect("a consulta deveria funcionar");
    let row = rows
        .first()
        .expect("a tarefa deveria existir")
        .as_record_unwrap();
    assert_eq!(
        row[0].as_str().expect("o nome deveria ser texto"),
        "Estudar Rust"
    );
    assert_eq!(
        row[1].as_str().expect("o ID deveria ser texto"),
        task.list_id.to_string()
    );
    let saved = &row[2];
    match description {
        Some(text) => assert_eq!(saved.as_str(), Some(text)),
        None => assert!(matches!(saved, toasty::stmt::Value::Null)),
    }
}
`}</Code>
              <p>Os testes conferem o valor gravado da descrição, a rejeição de IDs duplicados e o comportamento quando a lista pai está ausente. Uma inserção SQL direta verifica que a chave estrangeira também protege a base.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/queries.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/queries.rs" checkpoint>{`use toasty::sql;

use crate::features::{
    list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::turso::turso_list_repository::TursoListRepository,
    },
    task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::turso::{
            tests::support::{saved_task, test_database},
            turso_task_repository::TursoTaskRepository,
        },
    },
};

async fn check_description_roundtrip(description: Option<&str>) {
    let (database, saved) = saved_task(description).await;
    let repository = TursoTaskRepository::new(database);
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
    let lists = TursoListRepository::new(database.clone());
    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome deveria ser válido"),
    };
    lists
        .save(&other)
        .await
        .expect("a outra lista deveria ser salva");
    let tasks = TursoTaskRepository::new(database);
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
    let lists = TursoListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).expect("o nome deveria ser válido"),
    };
    lists.save(&list).await.expect("a lista deveria ser salva");
    let repository = TursoTaskRepository::new(database.clone());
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
    let repository = TursoTaskRepository::new(database.clone());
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
    let repository = TursoTaskRepository::new(database);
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
    let lists = TursoListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(original.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let repository = TursoTaskRepository::new(database);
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
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    sql::statement("UPDATE tasks SET description = ?1 WHERE id = ?2")
        .bind("a".repeat(TaskDescription::MAX_LENGTH + 1))
        .bind(task.id.to_string())
        .exec(&mut connection)
        .await
        .expect("o registro inválido de teste deveria ser preparado");

    let error = TursoTaskRepository::new(database)
        .find_by_list(task.list_id, Default::default())
        .await
        .expect_err("a descrição inválida deveria impedir a reconstrução da tarefa");
    assert!(matches!(&error, TaskRepositoryError::Persistence));
}
`}</Code>
              <p>Os cenários conferem a ordenação, o isolamento entre listas e a conversão da descrição. Eles também distinguem uma lista vazia de uma lista ausente e verificam a rejeição de dados armazenados que violem o domínio.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/query_plans.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/query_plans.rs" checkpoint>{`use toasty::sql;

use crate::features::task::infra::repositories::turso::{
    find_tasks_by_list::SQL, tests::support::test_database,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query(format!("EXPLAIN QUERY PLAN {SQL}"))
        .bind("list-id")
        .bind(51)
        .bind(100)
        .exec(&mut connection)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| {
            row.as_record_unwrap()[3]
                .as_str()
                .expect("o detalhe deveria ser texto")
        })
        .collect();
    let plan = details.join("\\n");
    assert!(plan.contains("tasks_list_name_id_idx"), "{plan}");
}
`}</Code>
              <p>EXPLAIN QUERY PLAN examina a mesma consulta que o repositório usa. O teste procura o índice esperado no plano.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sql_index", "sql_order", "pagination", "foreign_key", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Use o mesmo banco de teste para conferir a atualização seletiva, o rollback e a exclusão de tarefas.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/updates.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/updates.rs" checkpoint>{`use toasty::sql;

use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::turso::{
            tests::support::{saved_task, test_database},
            turso_task_repository::TursoTaskRepository,
        },
    },
    infra::database::turso::connection::connect,
};

async fn check_update(description: Option<&str>) {
    let (database, original) = saved_task(Some("Descrição anterior")).await;
    let repository = TursoTaskRepository::new(database.clone());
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

    let repository = TursoTaskRepository::new(database);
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
    let repository = TursoTaskRepository::new(database);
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
    let mut connection = connect(&database).await.unwrap();
    // A chave estrangeira existe no SQL, mas o ID não é um UUID do domínio.
    sql::statement("INSERT INTO lists (id, name) VALUES ('invalid-id', 'Lista de teste')")
        .exec(&mut connection)
        .await
        .unwrap();
    sql::statement("UPDATE tasks SET list_id = 'invalid-id' WHERE id = ?1")
        .bind(original.id.to_string())
        .exec(&mut connection)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);
    let name = TaskName::try_from("Nome novo".to_string()).unwrap();
    let result = repository.update(original.id, &name, None).await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));

    let rows = sql::query("SELECT name FROM tasks WHERE id = ?1")
        .bind(original.id.to_string())
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(
        rows[0].as_record_unwrap()[0].as_str(),
        Some(original.name.as_str())
    );
}
`}</Code>
              <p>Os testes verificam a alteração e a remoção da descrição, além do retorno para IDs ausentes. O cenário de rollback força uma conversão inválida após o <code>UPDATE</code> e confere que o dado antigo continua no banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/turso/tests/deletes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/deletes.rs" checkpoint>{`use toasty::sql;

use crate::features::{
    list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        infra::repositories::turso::turso_list_repository::TursoListRepository,
    },
    task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, SaveTaskOutcome, TaskRepository},
        domain::{task::Task, task_id::TaskId, task_name::TaskName},
        infra::repositories::turso::{
            tests::support::{saved_task, test_database},
            turso_task_repository::TursoTaskRepository,
        },
    },
};

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let (database, first) = saved_task(None).await;
    let repository = TursoTaskRepository::new(database.clone());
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

    let lists = TursoListRepository::new(database);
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
    let repository = TursoTaskRepository::new(database);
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
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let lists = TursoListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );
    let rows = sql::query("SELECT id FROM tasks")
        .exec(&mut connection)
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
    │       │       └── turso/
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
    │       │           ├── turso_task_repository.rs
    │       │           └── update_task.rs
    │       └── mod.rs
    └── infra/
        └── database/
            └── turso/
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
