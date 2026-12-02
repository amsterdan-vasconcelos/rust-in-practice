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
  "Abrir o banco somente na borda",
  "Mapear textos para tipos do domínio",
  "Verificar gravação, consulta, isolamento e índices"
]

const chapters = {
  chapter1: { id: "adicione-toasty-e-turso-local", title: "1. Adicione SQLx e SQLite" },
  chapter2: { id: "declare-a-infraestrutura-do-banco-e-do-repositorio", title: "2. Declare os módulos globais do banco" },
  chapter3: { id: "crie-o-esquema-abra-a-conexao-e-classifique-os-erros", title: "3. Crie o esquema de listas e tarefas" },
  databaseConnection: { id: "abra-o-banco-e-classifique-os-erros", title: "4. Abra o banco e classifique os erros" },
  prepareDatabaseTests: { id: "prepare-os-testes-do-banco-global", title: "5. Prepare os testes do banco global" },
  testDatabase: { id: "teste-o-banco-global", title: "6. Teste migração e integridade" },
  repositoryModules: { id: "declare-os-modulos-do-repositorio-de-listas", title: "7. Declare os módulos e prepare os erros do repositório" },
  chapter4: { id: "converta-as-linhas-e-implemente-a-criacao-e-as-consultas", title: "8. Converta as linhas e implemente a criação e as consultas" },
  chapter5: { id: "implemente-atualizacao-exclusao-e-conecte-o-contrato", title: "9. Implemente atualização, exclusão e conecte o contrato" },
  prepareRepositoryTests: { id: "prepare-os-testes-do-repositorio", title: "10. Prepare os testes do repositório" },
  chapter6: { id: "teste-a-persistencia-com-turso-em-memoria", title: "11. Teste a gravação" },
  testRepositoryReads: { id: "teste-queries", title: "12. Teste as consultas" },
  testRepositoryPlans: { id: "teste-query-plans", title: "13. Verifique o plano de consulta" },
  testRepositoryUpdates: { id: "teste-updates", title: "14. Teste a atualização" },
  testRepositoryDeletes: { id: "teste-deletes", title: "15. Teste a exclusão" },
  chapter7: { id: "confira-esta-versao", title: "16. Confira esta versão" },
  chapter8: { id: "confira-os-arquivos-da-aula", title: "17. Confira os arquivos da aula" },
  chapter9: { id: "confira-sua-compreensao", title: "18. Confira sua compreensão" },
}

export default function ListSqliteLesson() {
  const { lesson, total, pagination } = getLessonPage("03-list-sqlite")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>Agora as listas precisam sobreviver ao fim do programa. O SQLite guarda os dados em um arquivo local e o SQLx executa as instruções SQL a partir do Rust. Declare o SQLx no manifesto. O Cargo baixa e compila a dependência quando você rodar <code>cargo test</code>.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "derive"] }
thiserror = "2"
uuid = { version = "1", features = ["v4"] }


[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
`}</Code>
              <p><code>default-features = false</code> desliga os recursos opcionais padrão do SQLx. <code>runtime-tokio</code> integra o driver ao runtime assíncrono, <code>sqlite</code> habilita o banco local e <code>derive</code> disponibiliza <code>#[derive(sqlx::FromRow)]</code> para mapear os resultados das consultas.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>A conexão e as migrações serão usadas pelas duas features. Comece pela estrutura de <code>src/infra/database/sqlite</code>.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/infra/database/sqlite/migrations
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/infra/database/sqlite/migrations</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>infra</code> no <code>main.rs</code> e siga até os módulos <code>connection</code> e <code>error</code>.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;
mod infra;
mod shared;

fn main() {}
`}</Code>
              <p>O novo <code>mod infra;</code> liga o código que abre o banco aos módulos da raiz. O ponto de entrada continua vazio até a aula de HTTP.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod database;
`}</Code>
              <p>O módulo <code>database</code> abriga a infraestrutura de banco compartilhada pelas features.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>A declaração <code>sqlite</code> identifica a implementação de banco escolhida para este projeto.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs">{`pub mod connection;
pub mod error;
`}</Code>
              <p><code>connection</code> expõe a abertura do banco. <code>error</code> expõe a função que classifica erros do driver para os repositórios.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com os módulos declarados, escreva primeiro o esquema de listas e depois o de tarefas. Cada índice entra depois da tabela que ele organiza.</p>
            <Subchapter title={<code>src/infra/database/sqlite/migrations/0001_create_lists.sql</code>}>
              <Code language="sql" path="src/infra/database/sqlite/migrations/0001_create_lists.sql" checkpoint>{`CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
);
`}</Code>
              <p>A tabela de listas guarda o UUID como texto e exige que o nome esteja presente.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/migrations/0002_index_lists.sql</code>}>
              <Code language="sql" path="src/infra/database/sqlite/migrations/0002_index_lists.sql" checkpoint>{`CREATE INDEX IF NOT EXISTS lists_name_id_idx ON lists(name, id);
`}</Code>
              <p>O índice acompanha os campos usados para filtrar ou ordenar a página.</p>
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
            <Glossary terms={["sql_schema", "sql_index", "foreign_key", "sql_order", "option"]} />
          </Chapter>
          <Chapter {...chapters.databaseConnection}>
            <p>Com as quatro migrações disponíveis, abra o banco, aplique o esquema na ordem dos arquivos e classifique as falhas do SQLite.</p>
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
              <p><code>open_database</code> prepara o banco e devolve um <code>SqlitePool</code> para os serviços compartilharem.</p>
              <ol>
                <li><strong>Escolha o banco.</strong> <code>filename(path)</code> recebe o caminho do arquivo. O servidor abre <code>todo.db</code> e <code>create_if_missing(true)</code> permite criá-lo na primeira execução. O caminho especial <code>:memory:</code> abre um banco temporário para cada teste.</li>
                <li><strong>Configure as chaves estrangeiras.</strong> <code>foreign_keys(true)</code> faz o SQLx ativar essa regra em cada conexão que abrir. A regra vincula cada tarefa a uma lista existente e excluir as tarefas quando a lista for removida.</li>
                <li><strong>Compartilhe a conexão pelo pool.</strong> <code>SqlitePool</code> empresta uma conexão às operações e a recebe de volta quando elas terminam. Aqui, <code>max_connections(1)</code> basta para executar as consultas em sequência. <code>idle_timeout(None)</code> e <code>max_lifetime(None)</code> mantêm essa conexão aberta entre as chamadas. Nos testes, fechar a conexão descartaria o banco em memória.</li>
                <li><strong>Aplique o esquema em uma transação.</strong> <code>include_str!</code> incorpora o conteúdo de cada arquivo ao binário. O <code>for</code> executa os quatro scripts, criando cada tabela antes do índice correspondente. <code>commit()</code> confirma os comandos juntos. Se um comando falhar, <code>?</code> devolve o erro e o SQLx desfaz as alterações da transação. <code>IF NOT EXISTS</code> permite reaplicar o esquema e preservar o que já existe.</li>
              </ol>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/error.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/error.rs" checkpoint>{`pub enum QueryFailure {
    Busy,
    Constraint,
    Persistence,
}

pub fn classify(error: &sqlx::Error) -> QueryFailure {
    match error {
        sqlx::Error::PoolTimedOut => QueryFailure::Busy,
        sqlx::Error::Database(source) => {
            // Os oito bits inferiores identificam o código primário do SQLite.
            let primary_code = source
                .code()
                .and_then(|code| code.parse::<u32>().ok())
                .map(|code| code & 0xff);
            match primary_code {
                Some(5 | 6) => QueryFailure::Busy, // SQLITE_BUSY | SQLITE_LOCKED
                Some(19) => QueryFailure::Constraint, // SQLITE_CONSTRAINT
                _ => QueryFailure::Persistence,
            }
        }
        _ => QueryFailure::Persistence,
    }
}
`}</Code>
              <p>Imagine que um <code>INSERT</code> tente repetir um ID de lista. O SQLite rejeita a gravação porque <code>id</code> é a chave primária. <code>classify</code> traduz a falha em uma categoria que o repositório entende.</p>
              <ol>
                <li><strong>Identifique o tipo de falha.</strong> <code>PoolTimedOut</code> indica que nenhuma conexão ficou disponível a tempo. Já <code>sqlx::Error::Database</code> traz o erro devolvido pelo SQLite.</li>
                <li><strong>Leia o código primário.</strong> <code>code()</code> devolve o código como texto, se houver um. <code>parse::&lt;u32&gt;().ok()</code> tenta interpretá-lo como número, e <code>&amp; 0xff</code> conserva os oito bits inferiores. Assim, um código detalhado de chave primária ou estrangeira ainda é reconhecido como uma violação de restrição.</li>
                <li><strong>Classifique o erro.</strong> <code>5</code> ou <code>6</code> indica que o banco está ocupado ou bloqueado. <code>19</code> indica uma restrição violada. Os demais casos viram <code>Persistence</code>. Os adaptadores usam essas categorias para devolver seus próprios tipos de erro.</li>
              </ol>
            </Subchapter>
            <Glossary terms={["sqlx", "connection_pool", "include_str", "sql_transaction", "foreign_key", "enum_match", "option", "question_mark", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters.prepareDatabaseTests}>
            <p>Com a conexão pronta, prepare bancos descartáveis para testar a inicialização em disco.</p>
            <Code language="bash">{`mkdir -p src/infra/database/sqlite/tests
`}</Code>
            <p>A pasta guarda os cenários de migração e de integridade.</p>
            <Subchapter title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs" checkpoint>{`pub mod connection;
pub mod error;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente <code>mod tests;</code> após os módulos públicos. O atributo carrega a suíte apenas em testes.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/tests/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/tests/mod.rs" checkpoint>{`mod foreign_keys;
mod migrations;
mod support;
`}</Code>
              <p>Declare os módulos de migração e chaves estrangeiras junto do apoio.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/tests/support.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/tests/support.rs" checkpoint>{`use std::path::PathBuf;

use uuid::Uuid;

pub struct TemporaryDatabase {
    directory: PathBuf,
}

impl TemporaryDatabase {
    pub fn new() -> Self {
        let directory =
            std::env::temp_dir().join(format!("lists-and-tasks-test-{}", Uuid::new_v4()));
        std::fs::create_dir(&directory).expect("a pasta temporária deveria ser criada");
        Self { directory }
    }

    pub fn path(&self) -> String {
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
`}</Code>
              <p><code>TemporaryDatabase::new()</code> cria um diretório temporário com nome único. <code>path()</code> retorna o caminho do banco de teste. A implementação de <code>Drop</code> tenta apagar o diretório quando o valor sai de escopo.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "modules", "uuid", "ownership", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testDatabase}>
            <p>Com os arquivos temporários preparados, confira que a abertura preserva os dados e configura as chaves estrangeiras em cada conexão.</p>
            <Subchapter title={<code>src/infra/database/sqlite/tests/migrations.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/tests/migrations.rs" checkpoint>{`use sqlx::{Connection, SqliteConnection, sqlite::SqliteConnectOptions};
use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database, tests::support::TemporaryDatabase,
};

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
        sqlx::query(include_str!("../migrations/0001_create_lists.sql"))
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
`}</Code>
              <p>Um teste começa com um banco que só tem a tabela de listas. O outro reabre um banco completo e confere que a tarefa continua ligada à lista, sem duplicar registros.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/tests/foreign_keys.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/tests/foreign_keys.rs" checkpoint>{`use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database,
    error::{QueryFailure, classify},
    tests::support::TemporaryDatabase,
};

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
              <p>Os dois pools apontam para o mesmo arquivo e emprestam conexões distintas. Cada tentativa de inserir uma tarefa órfã deve falhar, e a contagem final continua valendo zero.</p>
            </Subchapter>
            <Subchapter title="Rode os testes desta etapa">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando.</p>
              <Code language="bash">{`cargo test infra::database::sqlite::tests
`}</Code>
              <p>O filtro seleciona os testes deste módulo. Espere <strong>3 testes aprovados</strong>.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "connection_pool", "sql_schema", "foreign_key", "tokio", "tests", "sql_parameters", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.repositoryModules}>
            <p>Com a infraestrutura global do banco pronta, passe para a feature de listas. O diretório <code>repositories/sqlite</code> reúne os arquivos que implementam o contrato usando esse banco.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/list/infra/repositories/sqlite
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/infra/repositories/sqlite</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>infra</code> na feature e siga até os módulos do repositório.</p>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>Além de <code>app</code> e <code>domain</code>, a feature passa a expor sua infraestrutura, onde o repositório concreto será implementado.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod repositories;
`}</Code>
              <p>A infraestrutura da lista começa com <code>repositories</code>. Os serviços e o HTTP serão registrados quando chegarmos a essas etapas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>O módulo <code>sqlite</code> reúne a implementação de persistência escolhida para listas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/mod.rs">{`mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod sqlite_list_repository;
`}</Code>
              <p>Os arquivos de SQL, conversão de linhas e erros ficam privados. O módulo público <code>sqlite_list_repository</code> expõe o adaptador, e os testes entram depois da implementação do adaptador.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/error.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/error.rs" checkpoint>{`use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::sqlite::error::{QueryFailure, classify},
};

impl From<sqlx::Error> for ListRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy,
            QueryFailure::Constraint => Self::ConstraintViolation,
            QueryFailure::Persistence => Self::Persistence,
        }
    }
}
`}</Code>
              <p>As chamadas ao SQLx, como <code>execute(...).await</code> e <code>fetch_optional(...).await</code>, podem devolver um <code>sqlx::Error</code>. O operador <code>?</code> usa este <code>From</code> para converter a falha em <code>ListRepositoryError</code> antes de devolvê-la. Crie a conversão antes de escrever as operações.</p>
            </Subchapter>
            <Glossary terms={["modules", "trait", "error_source", "from_into", "enum_match"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com a conversão de erros pronta, implemente <code>ListRow</code>, que converte os dados entre o banco e o domínio. Em seguida, escreva o INSERT com parâmetros e use esse modelo nas consultas.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/list_row.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/list_row.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(Debug, sqlx::FromRow)]
pub struct ListRow {
    id: String,
    name: String,
}

impl ListRow {
    pub fn into_list(self) -> Result<List, ListRepositoryError> {
        let id: ListId = self
            .id
            .parse()
            .map_err(|_| ListRepositoryError::Persistence)?;
        let name = ListName::try_from(self.name).map_err(|_| ListRepositoryError::Persistence)?;
        Ok(List { id, name })
    }
}
`}</Code>
              <p>Os campos vêm do banco como texto. A conversão chama os construtores do domínio e pode falhar mesmo quando a consulta SQL foi bem-sucedida.</p>
              <p><code>#[derive(sqlx::FromRow)]</code> gera a leitura das colunas pelo nome de cada campo. Por isso <code>query_as::&lt;_, ListRow&gt;(...)</code> pode montar uma <code>ListRow</code> a partir de <code>id</code> e <code>name</code>. <code>Debug</code> permite inspecionar a linha com <code>format!("&#123;row:?&#125;")</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/save_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/save_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
};

pub async fn save_list(database: &SqlitePool, list: &List) -> Result<(), ListRepositoryError> {
    sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind(list.id.to_string())
        .bind(list.name.as_str())
        .execute(database)
        .await?;
    Ok(())
}
`}</Code>
              <p>O INSERT recebe os valores por parâmetros. Assim, o nome entra como dado em vez de fazer parte do texto SQL.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/find_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/find_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId},
    infra::repositories::sqlite::list_row::ListRow,
};

pub async fn find_list(
    database: &SqlitePool,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let row = sqlx::query_as::<_, ListRow>("SELECT id, name FROM lists WHERE id = ?1")
        .bind(id.to_string())
        .fetch_optional(database)
        .await?;
    row.map(ListRow::into_list).transpose()
}
`}</Code>
              <p>O <code>WHERE id = ?1</code> limita a busca ao ID recebido com <code>bind</code>. <code>query_as::&lt;_, ListRow&gt;</code> usa <code>FromRow</code> para obter a struct, e <code>fetch_optional</code> devolve <code>None</code> quando a lista não existe. <code>map</code> tenta converter uma linha presente para o domínio. <code>transpose()</code> transforma <code>Option&lt;Result&lt;...&gt;&gt;</code> em <code>Result&lt;Option&lt;...&gt;&gt;</code>, separando uma busca sem resultado de um erro de conversão.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/find_lists.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/find_lists.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list::List,
        infra::repositories::sqlite::list_row::ListRow,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str = "SELECT id, name FROM lists ORDER BY name, id LIMIT ?1 OFFSET ?2";

pub async fn find_lists(
    database: &SqlitePool,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sqlx::query_as::<_, ListRow>(SQL)
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .fetch_all(database)
        .await?;
    rows.into_iter().map(ListRow::into_list).collect()
}
`}</Code>
              <p><code>query_as</code> converte cada linha em <code>ListRow</code>, e <code>fetch_all</code> entrega um vetor. A consulta solicita até <code>limit + 1</code> linhas. Ordenar por nome e depois por ID desempata listas com nomes iguais.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "fallible_conversion", "from_into", "map_err", "option", "sql_order", "pagination", "async", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com a criação e as consultas prontas, implemente a atualização e a exclusão usando a mesma conversão de erros. Por último, conecte essas operações à implementação de <code>ListRepository</code>.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/update_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/update_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
    domain::{list_id::ListId, list_name::ListName},
};

pub async fn update_list(
    database: &SqlitePool,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let result = sqlx::query("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
`}</Code>
              <p>Os parâmetros ligam o novo nome a <code>?1</code> e o ID a <code>?2</code>. Uma linha afetada significa <code>Updated</code>. Se o <code>WHERE</code> não encontrar o ID, o resultado é <code>NotFound</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/delete_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/delete_list.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
    domain::list_id::ListId,
};

pub async fn delete_list(
    database: &SqlitePool,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let result = sqlx::query("DELETE FROM lists WHERE id = ?1")
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
`}</Code>
              <p>No esquema, <code>tasks.list_id</code> referencia <code>lists.id</code> com <code>ON DELETE CASCADE</code>. Ao excluir uma lista, o SQLite exclui também as tarefas que apontam para ela. Vamos exercitar a cascata com tarefas gravadas pelos casos de uso nas próximas aulas. O <code>DELETE</code> usa o pool já configurado com <code>foreign_keys(true)</code>, por isso a regra vale na conexão que executa a exclusão.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/sqlite_list_repository.rs</code>}>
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
    shared::pagination::Pagination,
};

#[derive(Clone)]
pub struct SqliteListRepository {
    database: SqlitePool,
}

impl SqliteListRepository {
    pub fn new(database: SqlitePool) -> Self {
        Self { database }
    }
}

impl ListRepository for SqliteListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError> {
        save_list(&self.database, list).await
    }

    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        find_lists(&self.database, pagination).await
    }

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        find_list(&self.database, id).await
    }

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        update_list(&self.database, id, name).await
    }

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        delete_list(&self.database, id).await
    }
}
`}</Code>
              <p>O adaptador guarda um <code>SqlitePool</code> e implementa <code>ListRepository</code>. Cada método repassa o banco e os argumentos à operação correspondente, de modo que os casos de uso dependam do contrato.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "sql_parameters", "foreign_key", "enum_match", "clone", "trait", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.prepareRepositoryTests}>
            <p>Com o repositório ligado ao contrato, monte o banco em memória para os testes do adaptador.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/list/infra/repositories/sqlite/tests
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/infra/repositories/sqlite/tests</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/mod.rs</code>}>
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
              <p>Acrescente o módulo de testes à versão completa. <code>#[cfg(test)]</code> o inclui somente nas compilações de teste.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>O módulo registra o apoio e os testes de gravação, consulta, plano de execução, atualização e exclusão.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/support.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/support.rs" checkpoint>{`use crate::infra::database::sqlite::connection::open_database;
use sqlx::SqlitePool;

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "modules", "memory_db", "sqlx", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Com o banco de teste preparado, confira o que a gravação persiste e como o adaptador trata falhas.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/saves.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/saves.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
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
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let rows: Vec<(String, String)> = sqlx::query_as("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta SQL deveria funcionar");

    assert_eq!(rows, vec![(list.id.to_string(), "Compras".to_owned())]);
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
        .save(&list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(&list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation)
    ));
}
`}</Code>
              <p>O primeiro teste consulta diretamente a linha salva para conferir os valores no banco. O segundo repete um ID e verifica se o erro do banco vira <code>ConstraintViolation</code>.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sqlx", "sql_parameters", "tokio", "tests", "unwrap", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.testRepositoryReads}>
            <p>Depois da gravação, confira as leituras, a ordenação e os casos sem resultados.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/queries.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/queries.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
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
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let lists = repository
        .find_all(Default::default())
        .await
        .expect("a listagem deveria funcionar");
    assert_eq!(lists.len(), 1);
    assert_eq!(lists[0].id, list.id);
    assert_eq!(lists[0].name, list.name);
}

#[tokio::test]
async fn rejects_invalid_data_from_database() {
    let database = test_database().await;
    sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind("invalid-uuid")
        .bind("Compras")
        .execute(&database)
        .await
        .expect("o registro inválido deveria ser inserido para o teste");
    let repository = SqliteListRepository::new(database);

    let error = repository
        .find_all(Default::default())
        .await
        .expect_err("o UUID inválido armazenado deveria impedir a reconstrução da lista");
    assert!(matches!(&error, ListRepositoryError::Persistence));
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
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let found = repository
        .find_by_id(list.id)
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
            .find_all(Default::default())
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
            .find_by_id(ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}
`}</Code>
              <p>Os testes conferem buscas por ID, listagem vazia e lista ausente. Também inserem dados inválidos diretamente no banco para verificar se o repositório rejeita uma linha que não consegue reconstruir como <code>List</code>.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sqlx", "sql_parameters", "tokio", "tests", "unwrap", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.testRepositoryPlans}>
            <p>Com os resultados verificados, confira o índice que o SQLite escolhe para a consulta.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/query_plans.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/query_plans.rs" checkpoint>{`use crate::features::list::infra::repositories::sqlite::{
    find_lists::SQL, tests::support::test_database,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é uma constante do repositório, sem dados externos.
    let statement = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows: Vec<(i64, i64, i64, String)> = sqlx::query_as(statement)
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
    assert!(plan.contains("lists_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
`}</Code>
              <p>Um plano de consulta descreve como o banco pretende executar um comando SQL.</p>
              <p>O teste reaproveita a constante <code>SQL</code> do repositório. Como o texto é montado somente com <code>EXPLAIN QUERY PLAN</code> e essa constante, usamos <code>AssertSqlSafe</code>. Os valores dos parâmetros continuam chegando com <code>bind</code>. A consulta devolve quatro colunas por linha. A quarta, <code>detail</code>, descreve a etapa do plano que os asserts conferem.</p>
              <p>A consulta pede <code>ORDER BY name, id</code>. Como o índice <code>lists_name_id_idx</code> já organiza as entradas por nome e usa o ID para desempatar, o SQLite pode percorrê-lo nessa ordem e evitar uma etapa extra de ordenação.</p>
              <ol>
                <li><code>assert!(plan.contains("lists_name_id_idx"), "&#123;plan&#125;")</code> verifica se o SQLite escolheu o índice esperado.</li>
                <li><code>assert!(!plan.contains("ORDER BY"), "&#123;plan&#125;")</code> verifica se o plano ficou sem uma etapa separada de ordenação. O <code>ORDER BY name, id</code> continua no <code>SELECT</code>, onde define a ordem dos resultados.</li>
              </ol>
              <p>Se uma dessas condições falhar, o teste mostra o texto do plano. Assim, ele pode detectar que a listagem deixou de usar o índice mesmo quando os testes que conferem a ordem dos dados continuam passando.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sqlx", "sql_parameters", "tokio", "tests", "unwrap", "sql_index", "sql_order"]} />
          </Chapter>
          <Chapter {...chapters.testRepositoryUpdates}>
            <p>Depois de verificar as consultas, confira se a alteração preserva os outros registros.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/updates.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/updates.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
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
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    let name = ListName::try_from("Escola".to_string()).expect("o novo nome deveria ser válido");
    assert_eq!(
        repository
            .update_name(list.id, &name)
            .await
            .expect("a atualização deveria funcionar"),
        UpdateListOutcome::Updated
    );
    let name: String = sqlx::query_scalar("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .fetch_one(&database)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    assert_eq!(name, "Escola");
    let all = repository.find_all(Default::default()).await.unwrap();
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
            .update_name(ListId::new(), &name)
            .await
            .expect("a atualização por ID inexistente deveria retornar sem erro"),
        UpdateListOutcome::NotFound
    );
}
`}</Code>
              <p>O teste consulta a linha após a atualização para confirmar o novo nome. Com um ID ausente, espera <code>NotFound</code>.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sqlx", "sql_parameters", "tokio", "tests", "unwrap", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.testRepositoryDeletes}>
            <p>Por fim, confira a remoção e o resultado para um ID ausente.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/sqlite/tests/deletes.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/sqlite/tests/deletes.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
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
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    assert_eq!(
        repository
            .delete(list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );

    let rows: Vec<String> = sqlx::query_scalar("SELECT id FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows, vec![other.id.to_string()]);
    assert_eq!(
        repository.delete(list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert_eq!(
        repository
            .delete(ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
`}</Code>
              <p>Os testes verificam se a lista escolhida some e se o repositório devolve <code>NotFound</code> ao tentar excluir um ID que não existe.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sqlx", "sql_parameters", "tokio", "tests", "unwrap", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 63 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter8}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── features/
    │   └── list/
    │       ├── infra/
    │       │   ├── mod.rs
    │       │   └── repositories/
    │       │       ├── mod.rs
    │       │       └── sqlite/
    │       │           ├── delete_list.rs
    │       │           ├── error.rs
    │       │           ├── find_list.rs
    │       │           ├── find_lists.rs
    │       │           ├── list_row.rs
    │       │           ├── mod.rs
    │       │           ├── save_list.rs
    │       │           ├── sqlite_list_repository.rs
    │       │           ├── tests/
    │       │           │   ├── deletes.rs
    │       │           │   ├── mod.rs
    │       │           │   ├── queries.rs
    │       │           │   ├── query_plans.rs
    │       │           │   ├── saves.rs
    │       │           │   ├── support.rs
    │       │           │   └── updates.rs
    │       │           └── update_list.rs
    │       └── mod.rs
    ├── infra/
    │   ├── database/
    │   │   ├── mod.rs
    │   │   └── sqlite/
    │   │       ├── connection.rs
    │   │       ├── error.rs
    │   │       ├── migrations/
    │   │       │   ├── 0001_create_lists.sql
    │   │       │   ├── 0002_index_lists.sql
    │   │       │   ├── 0003_create_tasks.sql
    │   │       │   └── 0004_index_tasks.sql
    │   │       ├── mod.rs
    │   │       └── tests/
    │   │           ├── foreign_keys.rs
    │   │           ├── migrations.rs
    │   │           ├── mod.rs
    │   │           └── support.rs
    │   └── mod.rs
    └── main.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter9}>
            <p>Com a infraestrutura e o repositório de listas testados, retome a ordem do esquema, a cascata e a leitura do plano de consulta.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
