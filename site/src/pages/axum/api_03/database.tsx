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
  "Aplicar migrações versionadas com SQLx",
  "Configurar o pool SQLite e verificar sua concorrência"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Escreva o esquema inicial" },
  { id: "defina-o-esquema-e-incorpore-a-migracao", title: "3. Prepare a incorporação da migração" },
  { id: "declare-os-modulos", title: "4. Crie a pasta e declare os módulos do SQLite" },
  { id: "classifique-as-falhas-do-sqlite", title: "5. Classifique as falhas do SQLite" },
  { id: "prepare-o-pool-e-a-migracao-transacional", title: "6. Prepare o pool e a migração transacional" },
  { id: "teste-a-migracao-e-prepare-as-fixtures", title: "7. Teste a migração e prepare as fixtures" },
  { id: "teste-o-emprestimo-de-conexoes", title: "8. Teste o empréstimo de conexões" },
  { id: "teste-a-recuperacao-do-pool", title: "9. Confira a recuperação e o reuso do pool" },
  { id: "confira-a-etapa-antes-de-continuar", title: "10. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "11. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "12. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("database")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Quando Lia cria uma lista, ela precisa encontrá-la depois de reiniciar a API. Vamos guardar contas, listas, tarefas e sessões em um arquivo SQLite e usar SQLx para conversar com ele.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Do arquivo vazio ao pool pronto</p>
            <ol class="grid gap-1">
              <li>Escreva o esquema e os vínculos das tabelas.</li>
              <li>Valide o esquema anterior e execute a migração numa transação.</li>
              <li>Confira como emprestar e devolver conexões.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Abra o manifesto na raiz de <code>authentication-and-configuration</code>. Ao executar <code>cargo test</code> ou <code>cargo run</code>, o Cargo resolve as versões e baixa o que precisa para compilar.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <p>Atualize o manifesto com as dependências desta etapa. Use esta versão completa para manter as crates e as features que as aulas anteriores usam.</p>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
argon2 = { version = "0.5.3", features = ["std"] }
axum = "0.8.9"
dotenvy = "0.15.7"
serde = { version = "1.0.229", features = ["derive"] }
serde_json = "1.0.154"
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "macros", "migrate"] }
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread", "time", "sync"] }
tower-http = { version = "0.7.1", features = ["cors", "timeout"] }
tracing = "0.1.44"
tracing-subscriber = { version = "0.3.23", features = ["env-filter"] }
url = "2.5.8"
utoipa = "6"
uuid = { version = "1.29.2", features = ["v4"] }

[dev-dependencies]
tempfile = "3.27.0"
`}</Code>
            </Subchapter>
            <ul>
              <li><code>sqlx</code> fala com o banco. Com <code>default-features = false</code>, selecionamos só o que a API usa. <code>sqlite</code> habilita o driver e <code>runtime-tokio</code> integra o pool ao runtime da API.</li>
              <li><code>macros</code> disponibiliza o derive <code>FromRow</code> e a macro <code>migrate!</code>. <code>migrate</code> habilita a execução e o histórico das migrações.</li>
              <li>Nos testes, <code>tempfile</code> prepara diretórios isolados. As features <code>time</code> e <code>sync</code> de <code>tokio</code> permitem medir prazos e coordenar tarefas, por exemplo com <code>oneshot</code>.</li>
            </ul>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Comece pelo esquema. Ele garante que uma tarefa pertença a uma lista e que a lista tenha um proprietário. Na raiz do projeto, crie a pasta que vai guardar o SQL.</p>
            <Code language="bash">{`mkdir -p migrations
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force migrations</code>.</p>
            <Subchapter title={<code>migrations/0001_initial.sql</code>}>
              <p>O banco precisa representar os vínculos que o domínio já conhece. Crie as tabelas e peça ao SQLite para aplicar as chaves estrangeiras.</p>
              <Code language="sql" path="migrations/0001_initial.sql" checkpoint>{`-- Também aceita bancos SQLite com o mesmo esquema da API já aplicado.
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    owner_id TEXT NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS refresh_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS lists_owner_name_id_idx ON lists(owner_id, name, id);

CREATE INDEX IF NOT EXISTS tasks_list_name_id_idx ON tasks(list_id, name, id);

CREATE INDEX IF NOT EXISTS refresh_sessions_expiry_idx ON refresh_sessions(expires_at);

CREATE INDEX IF NOT EXISTS refresh_sessions_user_id_idx ON refresh_sessions(user_id);

-- Verifique as colunas antes de registrar a migração para um banco existente.
SELECT id, name, email, password_hash FROM users LIMIT 0;
SELECT id, name, owner_id FROM lists LIMIT 0;
SELECT id, list_id, name, description FROM tasks LIMIT 0;
SELECT id, user_id, token_hash, expires_at FROM refresh_sessions LIMIT 0;
`}</Code>
              <p>Leia de cima para baixo. users existe antes de lists, e lists existe antes de tasks. As sessões também apontam para users. ON DELETE CASCADE em tasks garante que elas acompanhem a exclusão de sua lista. O índice de listas começa por owner_id, depois vem a mesma ordem name e id usada nas páginas.</p>
            </Subchapter>
            <Subchapter title={<code>.gitattributes</code>}>
              <p>O SQL embutido precisa manter os mesmos finais de linha nos ambientes usados no curso. Fixe a regra no Git.</p>
              <Code language="text" path=".gitattributes" checkpoint>{`/migrations/*.sql text eol=lf
`}</Code>
              <p>Mantenha o SQL com finais de linha LF em todos os sistemas. Isso preserva o checksum que o SQLx usa para identificar a migração aplicada.</p>
            </Subchapter>
            <CodeExample language="text" title="Vínculos que o SQLite aplica">{`users.id ← lists.owner_id
lists.id ← tasks.list_id
users.id ← refresh_sessions.user_id
`}</CodeExample>
            <p>Cada seta aponta para a linha que precisa existir. Ao excluir uma lista, a ação <code>ON DELETE CASCADE</code> remove as tarefas ligadas a ela.</p>
            <Glossary terms={["database_migration", "sql_schema", "foreign_key", "sql_index"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Com o SQL escrito, informe ao Cargo quando ele precisa recompilar o binário. Daqui a pouco a conexão vai incorporar a migração com <code>sqlx::migrate!</code>.</p>
            <Subchapter title={<code>build.rs</code>}>
              <p>A migração será embutida no binário. Avise o Cargo de que editar o SQL deve disparar uma nova compilação.</p>
              <Code language="rust" path="build.rs" checkpoint>{`fn main() {
    println!("cargo:rerun-if-changed=migrations");
}
`}</Code>
              <p>O Cargo roda este script antes de compilar o binário. A linha rerun-if-changed manda recompilar a incorporação de sqlx::migrate! quando um arquivo em migrations muda.</p>
            </Subchapter>
            <Glossary terms={["database_migration", "cargo"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Agora prepare o código Rust que vai abrir o SQLite. Crie este caminho na raiz do projeto e declare os módulos de fora para dentro.</p>
            <Code language="bash">{`mkdir -p src/infra/database/sqlite
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/infra/database/sqlite</code>.</p>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>database</code>, <code>http</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod database;
pub mod http;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>database</code>, <code>http</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>sqlite</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/database/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>sqlite</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>connection</code>, <code>legacy_schema</code>, <code>sql</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs">{`mod connection;
mod legacy_schema;

pub mod sql;

pub use crate::infra::database::sqlite::connection::{DatabaseError, open_database};
`}</Code>
              <p>Declare a conexão, a verificação de esquema e a classificação de erros SQL.</p>
            </Subchapter>
            <Glossary terms={["modules", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Mesmo uma query correta pode encontrar outro escritor, perder a vaga no pool ou violar uma restrição. Prepare a classificação comum antes de escrever os adaptadores que vão usá-la.</p>
            <Subchapter title={<code>src/infra/database/sqlite/sql.rs</code>}>
              <p>Os repositórios precisam reconhecer bloqueios temporários e violações de restrição. Centralize a classificação dos erros SQL.</p>
              <Code language="rust" path="src/infra/database/sqlite/sql.rs" checkpoint>{`pub enum QueryFailure {
    Busy,
    Constraint,
    Persistence,
}

pub fn classify(error: &sqlx::Error) -> QueryFailure {
    match error {
        sqlx::Error::PoolTimedOut | sqlx::Error::PoolClosed => QueryFailure::Busy,
        sqlx::Error::Database(source) => {
            // Os oito bits inferiores do código estendido identificam o erro primário.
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
              <p>classify diferencia disputa por conexão ou escrita, violação de constraint e falha genérica. Isso permite que cada repositório traduza a mesma causa para um erro do seu contrato.</p>
            </Subchapter>
            <CodeExample language="text" title="Separe as causas de uma falha de consulta">{`Pool sem conexão até o prazo → Busy
Chave estrangeira violada     → Constraint
Outra falha de acesso         → Persistence
`}</CodeExample>
            <p>Essa classificação permite que os adaptadores tratem ocupação temporária, violação de dados e falha inesperada de maneiras diferentes.</p>
            <Glossary terms={["sqlx", "connection_pool", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>O arquivo SQLite pode ser aberto mais de uma vez. Antes da migração, confira se um arquivo sem histórico tem esquema compatível. Em seguida, defina como o pool abre as conexões e como a inicialização agrupa a validação e a migração.</p>
            <Subchapter title={<code>src/infra/database/sqlite/legacy_schema.rs</code>}>
              <p>Um arquivo de banco existente pode ter uma tabela incompatível. Confira o esquema antes de aceitar a base como ponto de partida para a migração.</p>
              <Code language="rust" path="src/infra/database/sqlite/legacy_schema.rs" checkpoint>{`use sqlx::SqliteConnection;

use crate::infra::database::sqlite::DatabaseError;

const INITIAL_MIGRATION: &str = include_str!("../../../../migrations/0001_initial.sql");

pub async fn validate(connection: &mut SqliteConnection) -> Result<(), DatabaseError> {
    let has_history: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = '_sqlx_migrations')",
    )
    .fetch_one(&mut *connection)
    .await?;

    if has_history {
        let initialized: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM _sqlx_migrations WHERE version = 1 AND success)",
        )
        .fetch_one(&mut *connection)
        .await?;
        if initialized {
            return Ok(());
        }
    }

    let tables: Vec<(String, String)> = sqlx::query_as(
        "SELECT name, sql FROM sqlite_schema
         WHERE name IN ('users', 'lists', 'tasks', 'refresh_sessions')",
    )
    .fetch_all(connection)
    .await?;

    if tables.is_empty() {
        return Ok(());
    }

    // Compare o esquema anterior com as mesmas definições que usamos para criar um banco novo.
    // Assim a adoção também confere chaves, unicidade e cascatas.
    for table in INITIAL_MIGRATION
        .split("CREATE TABLE IF NOT EXISTS ")
        .skip(1)
    {
        let (definition, _) = table
            .split_once(';')
            .expect("a definição deve terminar em ponto e vírgula");
        let name = definition
            .split_ascii_whitespace()
            .next()
            .expect("a tabela deve ter nome");
        let expected = normalized_sql(&format!("CREATE TABLE {definition}"));

        if !tables
            .iter()
            .any(|(actual_name, sql)| actual_name == name && normalized_sql(sql) == expected)
        {
            return Err(DatabaseError::IncompatibleSchema(name.to_owned()));
        }
    }

    Ok(())
}

fn normalized_sql(sql: &str) -> String {
    sql.split_ascii_whitespace()
        .collect::<String>()
        .to_ascii_lowercase()
}
`}</Code>
              <p>Se o histórico do SQLx já registra a versão inicial, o migrador confere o histórico. Sem histórico, compare o esquema existente com as definições iniciais. Um arquivo vazio pode ser criado normalmente. Um arquivo incompatível falha antes de receber alterações.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/connection.rs</code>}>
              <p>A aplicação precisa de um pool já ligado a um esquema pronto. Abra as conexões e mantenha validação e migração na mesma transação.</p>
              <Code language="rust" path="src/infra/database/sqlite/connection.rs" checkpoint>{`use std::{
    path::{self, Path},
    time::Duration,
};

use sqlx::{
    SqlitePool,
    migrate::{MigrateError, Migrator},
    sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions},
};
use thiserror::Error;
use tokio::time::{self, Instant};

use crate::{
    config::database::{BUSY_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT},
    infra::database::sqlite::{
        legacy_schema::validate,
        sql::{QueryFailure, classify},
    },
};

static MIGRATOR: Migrator = sqlx::migrate!();

#[derive(Debug, Error)]
pub enum DatabaseError {
    #[error("não foi possível abrir ou configurar o banco")]
    Connection(#[from] sqlx::Error),

    #[error("não foi possível aplicar as migrations do banco")]
    Migration(#[source] MigrateError),

    #[error("o esquema existente da tabela {0} é incompatível com a migração inicial")]
    IncompatibleSchema(String),
}

pub async fn open_database(path: &str) -> Result<SqlitePool, DatabaseError> {
    let pool = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await?;
    // No SQLite, o bloqueio de escrita serializa a validação e a migração.
    let mut transaction = pool.begin_with("BEGIN IMMEDIATE").await?;
    validate(&mut transaction).await?;
    MIGRATOR
        .run(&mut *transaction)
        .await
        .map_err(DatabaseError::Migration)?;
    transaction.commit().await?;
    Ok(pool)
}

fn connect_options(path: &Path) -> SqliteConnectOptions {
    SqliteConnectOptions::new()
        .filename(path)
        .create_if_missing(true)
        .foreign_keys(true)
        .busy_timeout(BUSY_TIMEOUT)
        .journal_mode(SqliteJournalMode::Wal)
}

pub async fn open_pool(path: &str, size: u32, wait: Duration) -> sqlx::Result<SqlitePool> {
    let pool = SqlitePoolOptions::new().acquire_timeout(wait);
    if path == ":memory:" {
        // O esquema em memória pertence à conexão. Preserve-a entre empréstimos.
        let options = SqliteConnectOptions::new()
            .in_memory(true)
            .foreign_keys(true)
            .busy_timeout(BUSY_TIMEOUT);
        return pool
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .test_before_acquire(false)
            .connect_with(options)
            .await;
    }

    // Um caminho absoluto é tratado como arquivo, inclusive se o nome começa com file:.
    let options = connect_options(&path::absolute(path)?);
    let pool = pool.max_connections(size);
    let deadline = Instant::now() + wait;
    loop {
        let result = pool
            .clone()
            .acquire_timeout(deadline.saturating_duration_since(Instant::now()))
            .connect_with(options.clone())
            .await;

        // Ativar WAL num arquivo novo pode devolver SQLITE_BUSY antes da migração.
        match result {
            Err(ref error)
                if Instant::now() < deadline && matches!(classify(error), QueryFailure::Busy) =>
            {
                let retry_at = Instant::now() + Duration::from_millis(25);
                time::sleep_until(retry_at.min(deadline)).await;
            }
            _ => return result,
        }
    }
}
`}</Code>
              <p>open_pool usa SqliteConnectOptions e separa dois prazos. busy_timeout é quanto o SQLite espera por um bloqueio de escrita. acquire_timeout é quanto o SQLx espera por uma conexão. Em arquivo, WAL permite sobrepor leitores a um escritor, mas ainda há um escritor por vez. Em memória, uma única conexão sem expiração mantém o esquema vivo. Ao abrir o banco, BEGIN IMMEDIATE reserva a escrita antes de validar o esquema e rodar as migrações. Assim duas partidas concorrentes não tentam aplicar a mesma migração ao mesmo tempo. commit confirma a validação e a migração juntas. Se uma etapa falhar, a transação sai sem confirmar.</p>
            </Subchapter>
            <CodeExample language="text" title="Uma transação protege a validação e a migração">{`BEGIN IMMEDIATE
  validar esquema e histórico no mesmo banco
  aplicar as migrações pendentes
COMMIT
`}</CodeExample>
            <p>O SQLite coordena os escritores com seu bloqueio de escrita. Abrir a transação antes de validar impede que outro processo mude o esquema entre a conferência e a migração.</p>
            <Glossary terms={["connection_pool", "database_migration", "sqlite_wal", "sql_transaction", "memory_db", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Antes de montar os repositórios, confira se um banco novo nasce com os vínculos corretos e se reabrir um arquivo preserva seu conteúdo. Depois prepare uma base em memória com uma conta e uma sessão válidas para os próximos testes.</p>
            <Subchapter title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <p>Registre <code>connection</code>, <code>legacy_schema</code>, <code>sql</code>, <code>tests</code>, <code>test_support</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs">{`mod connection;
mod legacy_schema;

pub mod sql;

pub use crate::infra::database::sqlite::connection::{DatabaseError, open_database};

#[cfg(test)]
mod tests;

#[cfg(test)]
pub mod test_support;
`}</Code>
              <p>Substitua o arquivo para incluir os testes de migração e as fixtures compartilhadas.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/test_support.rs</code>}>
              <p>Prepare um banco independente com as linhas que os testes seguintes precisam encontrar. Assim os vínculos já existem antes de testar cada operação.</p>
              <Code language="rust" path="src/infra/database/sqlite/test_support.rs" checkpoint>{`use sqlx::SqlitePool;
use uuid::Uuid;

use crate::{infra::database::sqlite::open_database, shared::test_support::TEST_USER_ID};

pub const TEST_SESSION_ID: Uuid = Uuid::from_u128(0x22222222_2222_4222_8222_222222222222);

pub async fn owned_test_database() -> SqlitePool {
    owned_test_database_at(":memory:").await
}

pub async fn owned_test_database_at(path: &str) -> SqlitePool {
    let pool = open_database(path)
        .await
        .expect("o banco de teste deveria abrir");

    sqlx::query(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES (?1, 'Fixture', 'fixture@example.test', 'hash-de-teste')",
    )
    .bind(TEST_USER_ID)
    .execute(&pool)
    .await
    .expect("o dono de teste deveria ser criado");
    sqlx::query(
        "INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
         VALUES (?1, ?2, 'hash-de-sessao-de-teste', unixepoch() + 3600)",
    )
    .bind(TEST_SESSION_ID.to_string())
    .bind(TEST_USER_ID)
    .execute(&pool)
    .await
    .expect("a sessão de teste deveria ser criada");
    pool
}
`}</Code>
              <p>owned_test_database aplica a migração e cria uma conta e uma sessão de teste. A conta usa o mesmo TEST_USER_ID do módulo compartilhado. Os testes que precisam de owner_id partem de uma conta válida e usam um banco independente.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/tests.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/infra/database/sqlite/tests.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/infra/database/sqlite/tests.rs" checkpoint>{`use std::time::Instant;

use crate::{
    config::database::{BUSY_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT},
    infra::database::sqlite::{
        DatabaseError,
        connection::open_pool,
        open_database,
        sql::{QueryFailure, classify},
    },
};

const INSERT_USER: &str = "INSERT INTO users (id, name, email, password_hash)
                          VALUES ('user-id', 'Maria', 'maria@example.com', 'hash-de-teste')";

#[tokio::test]
async fn opening_an_existing_database_skips_its_applied_migration() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let path = path.to_str().unwrap();
    let database = open_database(path).await.unwrap();
    sqlx::query(INSERT_USER).execute(&database).await.unwrap();
    database.close().await;

    let database = open_database(path).await.unwrap();
    let users: Vec<String> = sqlx::query_scalar("SELECT name FROM users WHERE id = 'user-id'")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(users, ["Maria"]);

    let migrations: Vec<(i64, String, bool)> =
        sqlx::query_as("SELECT version, description, success FROM _sqlx_migrations")
            .fetch_all(&database)
            .await
            .unwrap();
    assert_eq!(migrations, [(1, "initial".into(), true)]);
    database.close().await;
}

#[tokio::test]
async fn existing_compatible_schema_is_adopted_without_rewriting_data() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("existing.db");
    let path = path.to_str().unwrap();
    let database = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0001_initial.sql"))
        .execute(&database)
        .await
        .unwrap();
    sqlx::raw_sql(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES ('user-id', 'Maria', 'maria@example.com', 'hash-de-teste');
         INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id');
         INSERT INTO tasks (id, list_id, name) VALUES ('task-id', 'list-id', 'Estudar');
         INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
         VALUES ('session-id', 'user-id', 'hash-da-sessao', 123);",
    )
    .execute(&database)
    .await
    .unwrap();
    database.close().await;

    let database = open_database(path).await.unwrap();
    let data: (String, String, String, String) = sqlx::query_as(
        "SELECT users.password_hash, lists.name, tasks.name, refresh_sessions.token_hash
         FROM users JOIN lists ON lists.owner_id = users.id
         JOIN tasks ON tasks.list_id = lists.id
         JOIN refresh_sessions ON refresh_sessions.user_id = users.id",
    )
    .fetch_one(&database)
    .await
    .unwrap();
    assert_eq!(
        data,
        (
            "hash-de-teste".into(),
            "Escola".into(),
            "Estudar".into(),
            "hash-da-sessao".into()
        )
    );
    database.close().await;
}

#[tokio::test]
async fn initial_migration_rejects_a_legacy_database_without_changing_application_data() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("legacy.db");
    let path = path.to_str().unwrap();
    let database = open_pool(path, 1, POOL_WAIT_TIMEOUT).await.unwrap();
    sqlx::raw_sql(
        "CREATE TABLE lists (id TEXT PRIMARY KEY, name TEXT NOT NULL);
         INSERT INTO lists VALUES ('old-id', 'Lista existente');",
    )
    .execute(&database)
    .await
    .unwrap();
    database.close().await;

    assert!(matches!(
        open_database(path).await,
        Err(DatabaseError::IncompatibleSchema(_))
    ));

    let database = open_pool(path, 1, POOL_WAIT_TIMEOUT).await.unwrap();
    let lists: Vec<String> = sqlx::query_scalar("SELECT name FROM lists WHERE id = 'old-id'")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(lists, ["Lista existente"]);

    let tables: Vec<String> = sqlx::query_scalar(
        "SELECT name FROM sqlite_schema
         WHERE type = 'table' AND name IN ('users', 'tasks', 'refresh_sessions')",
    )
    .fetch_all(&database)
    .await
    .unwrap();
    assert!(tables.is_empty());
    database.close().await;
}

#[tokio::test]
async fn fresh_schema_requires_an_existing_owner_for_every_list() {
    let database = open_database(":memory:").await.unwrap();
    sqlx::query("INSERT INTO lists (id, name) VALUES ('list-id', 'Escola')")
        .execute(&database)
        .await
        .expect_err("a lista precisa ter dono");
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id')")
        .execute(&database)
        .await
        .expect_err("o dono precisa existir");

    sqlx::query(INSERT_USER).execute(&database).await.unwrap();
    let inserted = sqlx::query(
        "INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id')",
    )
    .execute(&database)
    .await
    .unwrap();
    assert_eq!(inserted.rows_affected(), 1);
}

#[tokio::test]
async fn existing_schema_without_foreign_keys_is_rejected() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("incompatible.db");
    let path = path.to_str().unwrap();
    let database = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await.unwrap();

    let schema = include_str!("../../../../migrations/0001_initial.sql")
        .replace(" REFERENCES lists(id) ON DELETE CASCADE", "");
    // O SQL é a migração do teste com uma cláusula fixa removida.
    sqlx::raw_sql(sqlx::AssertSqlSafe(schema))
        .execute(&database)
        .await
        .unwrap();
    database.close().await;

    assert!(matches!(
        open_database(path).await,
        Err(DatabaseError::IncompatibleSchema(table)) if table == "tasks"
    ));

    let database = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await.unwrap();
    let has_history: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM sqlite_schema WHERE name = '_sqlx_migrations')",
    )
    .fetch_one(&database)
    .await
    .unwrap();
    assert!(!has_history);
    database.close().await;
}

#[tokio::test]
async fn concurrent_startups_apply_initial_migration_once() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("shared.db");
    let path = path.to_str().unwrap();
    let (first, second) = tokio::join!(open_database(path), open_database(path));
    let first = first.unwrap();
    let second = second.unwrap();

    let migrations: i64 = sqlx::query_scalar("SELECT count(*) FROM _sqlx_migrations")
        .fetch_one(&second)
        .await
        .unwrap();
    assert_eq!(migrations, 1);
    first.close().await;
    second.close().await;
}

#[tokio::test]
async fn waiting_write_succeeds_when_other_transaction_releases_lock() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let database = open_database(path.to_str().unwrap()).await.unwrap();
    let transaction = database.begin_with("BEGIN IMMEDIATE").await.unwrap();

    let write = sqlx::query(INSERT_USER).execute(&database);
    let release = async {
        tokio::time::sleep(std::time::Duration::from_millis(50)).await;
        transaction.commit().await.unwrap();
    };

    let (result, ()) = tokio::join!(write, release);
    assert_eq!(result.unwrap().rows_affected(), 1);
    database.close().await;
}

#[tokio::test]
async fn waiting_write_returns_busy_after_timeout() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let database = open_database(path.to_str().unwrap()).await.unwrap();
    let transaction = database.begin_with("BEGIN IMMEDIATE").await.unwrap();

    let started = Instant::now();
    let error = sqlx::query(INSERT_USER)
        .execute(&database)
        .await
        .expect_err("a escrita deveria esgotar o prazo");
    assert!(matches!(classify(&error), QueryFailure::Busy));
    assert!(started.elapsed() >= BUSY_TIMEOUT);

    transaction.rollback().await.unwrap();
    database.close().await;
}
`}</Code>
              <p>Os testes abrem arquivos temporários para observar o histórico, a adoção de um esquema compatível e a rejeição de um esquema incompleto. Dois testes mantêm uma transação de escrita aberta para separar a espera que termina em sucesso daquela que excede o prazo.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "database_migration", "tests", "foreign_key"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Agora que a migração funciona, ocupe todas as conexões e observe o que acontece com o próximo pedido. Confira também se abandonar uma transação devolve a vaga e libera o bloqueio de escrita.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/infra/database/sqlite/pool_tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/infra/database/sqlite/pool_tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <p>Registre <code>connection</code>, <code>legacy_schema</code>, <code>sql</code>, <code>pool_tests</code>, <code>tests</code>, <code>test_support</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs" checkpoint>{`mod connection;
mod legacy_schema;

pub mod sql;

pub use crate::infra::database::sqlite::connection::{DatabaseError, open_database};

#[cfg(test)]
mod pool_tests;

#[cfg(test)]
mod tests;

#[cfg(test)]
pub mod test_support;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa que acrescenta <code>pool_tests</code> aos módulos de teste.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/pool_tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>capacity</code>, <code>recovery</code>, <code>reuse</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/database/sqlite/pool_tests/mod.rs" checkpoint>{`mod capacity;
mod recovery;
mod reuse;
mod support;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>capacity</code>, <code>recovery</code>, <code>reuse</code>, <code>support</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/pool_tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/infra/database/sqlite/pool_tests/support.rs" checkpoint>{`use std::time::Duration;

use sqlx::SqlitePool;

use crate::infra::database::sqlite::connection::open_pool;

pub async fn memory_pool() -> SqlitePool {
    open_pool(":memory:", 1, Duration::from_secs(1))
        .await
        .expect("o pool deveria abrir")
}

pub async fn count_entries(pool: &SqlitePool) -> i64 {
    sqlx::query_scalar("SELECT COUNT(*) FROM entries")
        .fetch_one(pool)
        .await
        .expect("a contagem deveria funcionar")
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/pool_tests/capacity.rs</code>}>
              <p>Ocupe as vagas previstas e tente uma operação adicional. Assim o cenário chega de fato ao limite que pretende testar.</p>
              <Code language="rust" path="src/infra/database/sqlite/pool_tests/capacity.rs" checkpoint>{`use std::time::{Duration, Instant};

use crate::infra::database::sqlite::{connection::open_pool, pool_tests::support::memory_pool};

#[tokio::test]
async fn clones_share_limit_and_waiting_has_a_deadline() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let wait = Duration::from_secs(1);
    let pool = open_pool(path.to_str().unwrap(), 5, wait).await.unwrap();
    let second_pool = pool.clone();
    let mut loans = Vec::new();
    for _ in 0..5 {
        let mut connection = second_pool.acquire().await.expect("deveria haver vaga");
        // A mesma tabela temporária em cada empréstimo exige conexões distintas.
        sqlx::query("CREATE TEMP TABLE identity (id INTEGER)")
            .execute(&mut *connection)
            .await
            .expect("cada empréstimo deveria ter sua própria conexão");
        let enabled: i64 = sqlx::query_scalar("PRAGMA foreign_keys")
            .fetch_one(&mut *connection)
            .await
            .unwrap();
        assert_eq!(enabled, 1);
        loans.push(connection);
    }

    let started = Instant::now();
    let result = pool.acquire().await;
    assert!(matches!(result, Err(sqlx::Error::PoolTimedOut)));
    assert!(started.elapsed() >= wait);
    assert_eq!(pool.size(), 5);

    drop(loans.pop());
    let value: i64 = sqlx::query_scalar("SELECT 1")
        .fetch_one(&pool)
        .await
        .expect("a devolução deveria liberar uma vaga");
    assert_eq!(value, 1);
    drop(loans);
    pool.close().await;
}

#[tokio::test]
async fn cancelled_waiter_does_not_lose_capacity() {
    let pool = memory_pool().await;
    let connection = pool.acquire().await.expect("deveria haver vaga");
    assert!(
        tokio::time::timeout(Duration::from_millis(1), pool.acquire())
            .await
            .is_err()
    );
    drop(connection);
    let _next = pool
        .acquire()
        .await
        .expect("cancelar a espera não deveria perder a vaga");
    assert_eq!(pool.size(), 1);
}
`}</Code>
              <p>Preencha o pool e peça uma conexão pelo clone do handle. Ele usa as mesmas vagas. A segunda parte cancela uma espera e verifica que a vaga volta a ser utilizável depois da devolução.</p>
            </Subchapter>
            <Glossary terms={["connection_pool", "tests", "tokio"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Agora que vimos a espera por uma vaga, vamos conferir o que acontece quando uma transação é abandonada e outra operação precisa reutilizar a conexão.</p>
            <Subchapter title={<code>src/infra/database/sqlite/pool_tests/recovery.rs</code>}>
              <p>Provoque uma falha enquanto há uma vaga emprestada. Observe se a capacidade volta a ficar disponível depois que a operação termina.</p>
              <Code language="rust" path="src/infra/database/sqlite/pool_tests/recovery.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::infra::database::sqlite::pool_tests::support::{count_entries, memory_pool};

async fn create_entries(pool: &SqlitePool) {
    sqlx::query("CREATE TABLE entries (id INTEGER PRIMARY KEY)")
        .execute(pool)
        .await
        .expect("a tabela deveria ser criada");
}

#[tokio::test]
async fn unfinished_transaction_rolls_back_and_releases_write_lock() {
    let pool = memory_pool().await;
    create_entries(&pool).await;
    let mut transaction = pool.begin_with("BEGIN IMMEDIATE").await.unwrap();
    sqlx::query("INSERT INTO entries VALUES (1)")
        .execute(&mut *transaction)
        .await
        .expect("a escrita deveria funcionar");
    drop(transaction);

    sqlx::query("INSERT INTO entries VALUES (2)")
        .execute(&pool)
        .await
        .expect("a escrita deveria prosseguir após o rollback");
    assert_eq!(count_entries(&pool).await, 1);
    let id: i64 = sqlx::query_scalar("SELECT id FROM entries")
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(id, 2);
}

#[tokio::test]
async fn cancelling_a_transaction_rolls_back_and_restores_capacity() {
    let pool = memory_pool().await;
    create_entries(&pool).await;
    let task_pool = pool.clone();
    let (started, ready) = tokio::sync::oneshot::channel();
    let task = tokio::spawn(async move {
        let mut transaction = task_pool.begin().await.unwrap();
        sqlx::query("INSERT INTO entries VALUES (1)")
            .execute(&mut *transaction)
            .await
            .expect("a escrita deveria funcionar");
        started.send(()).expect("o teste deveria aguardar o início");
        std::future::pending::<()>().await;
        drop(transaction);
    });
    ready.await.expect("a transação deveria estar aberta");
    task.abort();
    assert!(
        task.await
            .expect_err("a tarefa deveria ser cancelada")
            .is_cancelled()
    );
    assert_eq!(count_entries(&pool).await, 0);
    sqlx::query("INSERT INTO entries VALUES (2)")
        .execute(&pool)
        .await
        .expect("o banco deveria aceitar novas escritas");
}
`}</Code>
              <p>Mantenha uma transação de escrita em andamento. Ao descartá-la ou cancelar a tarefa, o pool precisa recuperar a conexão e o SQLite deve desfazer a escrita pendente.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/sqlite/pool_tests/reuse.rs</code>}>
              <p>O caminho seguinte deve receber uma conexão utilizável depois que a primeira é devolvida. Verifique o estado encontrado pela nova operação.</p>
              <Code language="rust" path="src/infra/database/sqlite/pool_tests/reuse.rs" checkpoint>{`use crate::infra::database::sqlite::pool_tests::support::memory_pool;

#[tokio::test]
async fn reuses_connection_after_success_and_sql_error() {
    let pool = memory_pool().await;
    let mut connection = pool.acquire().await.expect("deveria haver vaga");
    sqlx::query("CREATE TEMP TABLE marker (value INTEGER)")
        .execute(&mut *connection)
        .await
        .expect("a tabela deveria ser criada");
    sqlx::query("INSERT INTO marker VALUES (42)")
        .execute(&mut *connection)
        .await
        .expect("o marcador deveria ser salvo");
    assert!(
        sqlx::query("INSERT INTO missing_table VALUES (1)")
            .execute(&mut *connection)
            .await
            .is_err()
    );
    drop(connection);

    let marker: i64 = sqlx::query_scalar("SELECT value FROM marker")
        .fetch_one(&pool)
        .await
        .expect("a tabela temporária deveria continuar existindo");
    assert_eq!(marker, 42);
    assert_eq!(pool.size(), 1);
}

#[tokio::test]
async fn keeps_foreign_keys_enabled_when_reusing_a_connection() {
    let pool = memory_pool().await;
    let mut connection = pool.acquire().await.expect("deveria haver vaga");
    sqlx::raw_sql(
        "CREATE TABLE parent (id INTEGER PRIMARY KEY);
         CREATE TABLE child (parent_id INTEGER REFERENCES parent(id));",
    )
    .execute(&mut *connection)
    .await
    .unwrap();
    drop(connection);

    let mut connection = pool.acquire().await.expect("deveria haver vaga");
    let enabled: i64 = sqlx::query_scalar("PRAGMA foreign_keys")
        .fetch_one(&mut *connection)
        .await
        .unwrap();
    assert_eq!(enabled, 1);
    assert!(
        sqlx::query("INSERT INTO child VALUES (1)")
            .execute(&mut *connection)
            .await
            .is_err()
    );
}
`}</Code>
              <p>A primeira verificação reaproveita a conexão depois de um sucesso e de um erro de SQL. A segunda tenta quebrar uma chave estrangeira para confirmar que a proteção continua ativa na conexão reutilizada.</p>
            </Subchapter>
            <CodeExample language="text" title="O ciclo de uma vaga do pool">{`acquire → executar consulta → descartar a conexão emprestada → nova aquisição
`}</CodeExample>
            <p>O teste precisa observar tanto a espera sem vaga quanto a recuperação. Um resultado de timeout, por si só, não prova que a vaga foi devolvida.</p>
            <Glossary terms={["connection_pool", "sql_transaction", "async", "tests"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 103 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
├── .gitattributes
├── Cargo.toml
└── build.rs
migrations/
└── 0001_initial.sql
src/infra/
└── mod.rs
src/infra/database/
└── mod.rs
src/infra/database/sqlite/
├── connection.rs
├── legacy_schema.rs
├── mod.rs
├── sql.rs
├── test_support.rs
└── tests.rs
src/infra/database/sqlite/pool_tests/
├── capacity.rs
├── mod.rs
├── recovery.rs
├── reuse.rs
└── support.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[11]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
