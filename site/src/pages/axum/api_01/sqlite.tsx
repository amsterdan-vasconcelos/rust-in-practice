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
  "Preparar o banco local e criar a tabela de tarefas",
  "Implementar o repositório SQLite da feature de tarefas",
  "Conferir a gravação em um banco isolado nos testes",
]

const chapters = {
  declareOSuporteAoBanco: { id: "1-instale-o-suporte-ao-banco", title: "1. Declare o suporte ao banco" },
  declareOsModulosDoBanco: { id: "2-declare-os-modulos-da-infraestrutura", title: "2. Declare os módulos do banco" },
  abraOBancoEApliqueOEsquema: { id: "abra-o-banco-e-aplique-o-esquema", title: "3. Abra o banco e aplique o esquema" },
  declareOsModulosDoRepositorio: { id: "3-crie-a-tabela-e-implemente-a-gravacao", title: "4. Declare os módulos do repositório" },
  implementeAGravacaoNoSqlite: { id: "implemente-a-gravacao-no-turso", title: "5. Implemente a gravação de tarefas no SQLite" },
  implementeOContratoNoAdaptador: { id: "implemente-o-contrato-no-adaptador", title: "6. Implemente o contrato no adaptador" },
  prepareOBancoDeTestes: { id: "4-acrescente-e-rode-os-testes", title: "7. Prepare o banco em memória para os testes" },
  testeAGravacaoNoSqlite: { id: "teste-a-gravacao-no-turso", title: "8. Escreva os testes de gravação no SQLite" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "9. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "10. Confira sua árvore de arquivos" },
  review: { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
}

export default function SqliteLesson() {
  const { lesson, total, pagination } = getLessonPage("04-sqlite")
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout
      navigation={lessonGroups}
      outline={[objectivesSection, ...Object.values(chapters)]}
    >
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>O caso de uso já pede para gravar tarefas. Primeiro vamos preparar a abertura do banco SQLite. Depois vamos escrever o repositório que recebe esse banco e salva as tarefas.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
          <Chapter {...chapters.declareOSuporteAoBanco}>
            <p>O SQLite é o banco que guarda as tarefas em um arquivo local. O SQLx é a biblioteca Rust que abre esse banco e executa nossas instruções SQL. Declare a dependência no <code>Cargo.toml</code>.</p>
            <Subchapter id="cargo-toml" title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite"] }
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
`}</Code>
              <p><code>default-features = false</code> deixa explícitos os recursos de que precisamos. A feature <code>runtime-tokio</code> integra o SQLx ao runtime assíncrono que já usamos nos testes. A feature <code>sqlite</code> habilita o driver do banco local.</p>
              <p>O Cargo resolve, baixa e compila as dependências quando você rodar <code>cargo test</code> no fim da aula. Ele reaproveita o que já estiver no cache.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters.declareOsModulosDoBanco}>
            <p>Antes de abrir o banco, declare os módulos que vão agrupar a conexão com o SQLite em <code>src/infra/database</code>.</p>
            <Code language="bash">{`mkdir -p src/infra/database/sqlite
`}</Code>
            <Subchapter id="src-main-rs" title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;
mod infra;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p><code>mod infra;</code> conecta a infraestrutura comum. O programa de exemplo ainda imprime a mensagem da primeira aula.</p>
            </Subchapter>
            <Subchapter id="src-infra-mod-rs" title={<code>src/infra/mod.rs</code>}>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod database;
`}</Code>
              <p>A infraestrutura compartilhada declara <code>database</code>, que agrupa os módulos de conexão.</p>
            </Subchapter>
            <Subchapter id="src-infra-database-mod-rs" title={<code>src/infra/database/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p><code>database</code> registra o SQLite como a tecnologia de banco usada neste projeto.</p>
            </Subchapter>
            <Subchapter id="src-infra-turso-mod-rs" title={<code>src/infra/database/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/mod.rs" checkpoint>{`pub mod connection;
`}</Code>
              <p>O módulo <code>connection</code> expõe a função <code>open_database</code> para a aplicação e para os testes.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.abraOBancoEApliqueOEsquema}>
            <p>Com os módulos declarados, defina a tabela de tarefas e escreva a função que abre o banco e executa o esquema.</p>
            <Subchapter id="src-infra-turso-schema-sql" title={<code>src/infra/database/sqlite/schema.sql</code>}>
              <Code language="sql" path="src/infra/database/sqlite/schema.sql" checkpoint>{`CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT
);
`}</Code>
              <p>Cada linha em <code>tasks</code> tem um ID, um nome e uma descrição opcional. <code>PRIMARY KEY</code> impede a repetição do ID. <code>NOT NULL</code> exige ID e nome, enquanto a descrição pode ficar em <code>NULL</code> no banco. <code>IF NOT EXISTS</code> permite executar a criação ao reabrir a base.</p>
            </Subchapter>
            <Subchapter id="src-infra-turso-database-rs" title={<code>src/infra/database/sqlite/connection.rs</code>}>
              <Code language="rust" path="src/infra/database/sqlite/connection.rs" checkpoint>{`use sqlx::{
    SqlitePool,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
};

pub async fn open_database(path: &str) -> Result<SqlitePool, String> {
    let options = SqliteConnectOptions::new()
        .filename(path)
        .in_memory(path == ":memory:")
        .create_if_missing(true);

    let database = SqlitePoolOptions::new()
        .max_connections(1)
        .idle_timeout(None)
        .max_lifetime(None)
        .connect_with(options)
        .await
        .map_err(|error| format!("não foi possível abrir o banco {path}: {error}"))?;

    sqlx::query(include_str!("schema.sql"))
        .execute(&database)
        .await
        .map_err(|error| {
            format!("não foi possível criar a tabela de tarefas em {path}: {error}")
        })?;

    Ok(database)
}
`}</Code>
              <p>Vamos chamar <code>open_database("tasks.db")</code> no servidor. <code>filename(path)</code> recebe o caminho do arquivo, e <code>create_if_missing(true)</code> permite criá-lo na primeira execução. Nos testes, <code>:memory:</code> pede um banco que existe apenas durante o teste.</p>
              <p>O <code>SqlitePool</code> empresta uma conexão sempre que executamos uma consulta. Nesta API basta uma conexão, por isso usamos <code>max_connections(1)</code>. Com <code>idle_timeout(None)</code> e <code>max_lifetime(None)</code>, o pool mantém a conexão mesmo quando ela fica ociosa. Isso importa para os testes porque fechar a conexão descartaria o banco em memória.</p>
              <p>Depois de abrir o banco, <code>include_str!("schema.sql")</code> fornece o texto do esquema. <code>sqlx::query(...).execute(&amp;database).await</code> executa esse SQL pelo pool. Se a abertura ou a criação da tabela falhar, a mensagem inclui o caminho e o erro original.</p>
            </Subchapter>
            <Glossary terms={["sql_schema", "include_str", "sqlx", "connection_pool", "memory_db", "async", "result", "map_err", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.declareOsModulosDoRepositorio}>
            <p>Crie <code>src/features/task/infra/repositories/sqlite</code> para a implementação de <code>TaskRepository</code> feita com SQLite. Uma implementação para outro banco pode ficar em outra pasta de <code>repositories</code> e cumprir o mesmo contrato. A implementação desta aula recebe o banco aberto no capítulo anterior.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/repositories/sqlite
`}</Code>
            <p>Declare os módulos da feature antes de escrever a implementação.</p>
            <Subchapter id="src-features-task-mod-rs" title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>A feature ganha o módulo <code>infra</code> ao lado de <code>domain</code> e <code>app</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-mod-rs" title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
`}</Code>
              <p>O módulo <code>repositories</code> reúne as implementações de persistência.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-repositories-mod-rs" title={<code>src/features/task/infra/repositories/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>Esse arquivo registra <code>sqlite</code> como a implementação usada neste projeto.</p>
            </Subchapter>
            <Subchapter id="declare-o-modulo-turso-da-feature" title={<code>src/features/task/infra/repositories/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/mod.rs">{`mod save_task;

pub mod sqlite_task_repository;
`}</Code>
              <p>Cada declaração dá um lugar aos arquivos que vamos escrever. <code>pub mod sqlite_task_repository;</code> também deixa o repositório disponível para a montagem dos serviços.</p>
            </Subchapter>
            <Glossary terms={["modules", "trait"]} />
          </Chapter>
          <Chapter {...chapters.implementeAGravacaoNoSqlite}>
            <p>Com os módulos declarados, escreva a função que recebe uma tarefa do domínio e grava seus campos na tabela.</p>
            <Subchapter id="src-features-task-infra-turso-save-task-rs" title={<code>src/features/task/infra/repositories/sqlite/save_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/save_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::domain::task::Task;

pub async fn save_task(database: &SqlitePool, task: &Task) -> Result<(), String> {
    sqlx::query("INSERT INTO tasks (id, name, description) VALUES (?1, ?2, ?3)")
        .bind(task.id.as_str())
        .bind(task.name.as_str())
        .bind(task.description.as_deref())
        .execute(database)
        .await
        .map_err(|_| "não foi possível salvar a tarefa".to_string())?;

    Ok(())
}
`}</Code>
              <p>O <code>INSERT</code> indica quais colunas serão gravadas. Cada <code>.bind()</code> associa um valor ao próximo parâmetro. Aqui, <code>?1</code> recebe o ID, <code>?2</code> recebe o nome e <code>?3</code> recebe a descrição. O SQLx envia esses valores separadamente do SQL, então um apóstrofo no texto pode ser gravado como parte do valor.</p>
              <p><code>as_deref()</code> transforma <code>Option&lt;String&gt;</code> em <code>Option&lt;&amp;str&gt;</code>, emprestando a descrição. O SQLx grava <code>None</code> como <code>NULL</code>. Se receber <code>Some("")</code>, grava um texto vazio.</p>
              <p><code>execute(database)</code> usa a conexão do pool. Quando a gravação termina, devolvemos <code>Ok(())</code> porque só precisamos indicar sucesso. Se o SQLite rejeitar o <code>INSERT</code>, <code>map_err</code> converte o erro para a mensagem de persistência do repositório.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "sql_parameters", "option", "ownership", "async", "result", "map_err", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.implementeOContratoNoAdaptador}>
            <p>Agora que a função SQL consegue salvar a tarefa, faça <code>SqliteTaskRepository</code> implementar o contrato da aplicação e delegar a gravação a essa função.</p>
            <Subchapter id="src-features-task-infra-turso-turso-task-repository-rs" title={<code>src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::repositories::sqlite::save_task::save_task,
};

pub struct SqliteTaskRepository {
    database: SqlitePool,
}

impl SqliteTaskRepository {
    pub fn new(database: SqlitePool) -> Self {
        Self { database }
    }
}

impl TaskRepository for SqliteTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }
}
`}</Code>
              <p>O adaptador guarda o <code>SqlitePool</code> e implementa a trait da aplicação. Quando recebe <code>save</code>, delega a gravação para a função que acabamos de escrever.</p>
            </Subchapter>
            <Glossary terms={["trait", "sqlx", "ownership"]} />
          </Chapter>
          <Chapter {...chapters.prepareOBancoDeTestes}>
            <p>Antes de testar a gravação, prepare uma função de apoio que abra um banco em memória para cada cenário.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/repositories/sqlite/tests
`}</Code>
            <p>Os testes de persistência vão ficar junto do adaptador, em arquivos por operação.</p>
            <Subchapter id="src-features-task-infra-turso-mod-rs" title={<code>src/features/task/infra/repositories/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/mod.rs" checkpoint>{`mod save_task;

pub mod sqlite_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Carregue o módulo <code>tests</code> somente ao compilar os testes.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-mod-rs" title={<code>src/features/task/infra/repositories/sqlite/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod saves;
mod support;
`}</Code>
              <p>Declare os testes de salvamento e o arquivo de apoio.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-support-rs" title={<code>src/features/task/infra/repositories/sqlite/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/support.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::infra::database::sqlite::connection::open_database;

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco de teste deveria abrir")
}
`}</Code>
              <p><code>:memory:</code> abre um banco em memória para cada cenário.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "modules", "memory_db", "async", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.testeAGravacaoNoSqlite}>
            <p>Com um banco em memória disponível para cada teste, confira as descrições salvas e o erro ao gravar um identificador repetido.</p>
            <Subchapter id="src-features-task-infra-turso-tests-saves-rs" title={<code>src/features/task/infra/repositories/sqlite/tests/saves.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/saves.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::TaskRepository,
    domain::task::Task,
    infra::repositories::sqlite::{
        sqlite_task_repository::SqliteTaskRepository, tests::support::test_database,
    },
};

async fn save_and_check(description: Option<String>) {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database.clone());

    let task = Task::new(
        "task-1".to_string(),
        "Estudar Rust".to_string(),
        description,
    )
    .expect("a tarefa deveria ser válida");

    repository
        .save(&task)
        .await
        .expect("a tarefa deveria ser salva");

    let rows: Vec<(String, String, Option<String>)> =
        sqlx::query_as("SELECT id, name, description FROM tasks")
            .fetch_all(&database)
            .await
            .expect("a consulta deveria funcionar");

    assert_eq!(rows, vec![(task.id, task.name, task.description)]);
}

#[tokio::test]
async fn saves_task_with_description() {
    save_and_check(Some("  Ler sobre Rust\\nFazer exercícios  ".to_string())).await;
}

#[tokio::test]
async fn saves_task_without_description() {
    save_and_check(None).await;
}

#[tokio::test]
async fn saves_task_with_empty_description() {
    save_and_check(Some(String::new())).await;
}

#[tokio::test]
async fn rejects_duplicate_id() {
    let database = test_database().await;

    let repository = SqliteTaskRepository::new(database);

    let task = Task::new("task-1".to_string(), "Estudar Rust".to_string(), None)
        .expect("a tarefa deveria ser válida");

    repository
        .save(&task)
        .await
        .expect("o primeiro salvamento deveria funcionar");

    let result = repository.save(&task).await;

    assert_eq!(result.unwrap_err(), "não foi possível salvar a tarefa");
}
`}</Code>
              <p>Os testes gravam pelo repositório e leem a tabela diretamente. <code>query_as</code> monta uma tupla de ID, nome e descrição para cada linha. <code>fetch_all</code> permite conferir que há exatamente uma linha e que ela contém os valores esperados. A descrição pode ser preenchida, vazia ou ausente. O último cenário verifica que repetir um ID gera erro.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sql_schema", "tokio", "tests", "unwrap", "option"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os cenários de gravação escritos, rode a suíte dentro de <code>tasks-api</code> e compare o total com o esperado.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resumo deve mostrar <strong>17 testes aprovados</strong>, incluindo as 4 verificações de gravação no SQLite.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
            <p>Sua árvore de arquivos deve ficar assim.</p>
            <Code language="text">{`tasks-api/
├── Cargo.lock
├── Cargo.toml
├── src/
│   ├── features/
│   │   ├── mod.rs
│   │   └── task/
│   │       ├── app/
│   │       │   ├── interfaces/
│   │       │   │   ├── mod.rs
│   │       │   │   └── task_repository.rs
│   │       │   ├── mod.rs
│   │       │   └── usecases/
│   │       │       ├── create_task.rs
│   │       │       ├── mod.rs
│   │       │       └── tests/
│   │       │           ├── create_task.rs
│   │       │           ├── mod.rs
│   │       │           └── support.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   ├── task.rs
│   │       │   └── tests.rs
│   │       ├── infra/
│   │       │   ├── mod.rs
│   │       │   └── repositories/
│   │       │       ├── mod.rs
│   │       │       └── sqlite/
│   │       │           ├── mod.rs
│   │       │           ├── save_task.rs
│   │       │           ├── sqlite_task_repository.rs
│   │       │           └── tests/
│   │       │               ├── mod.rs
│   │       │               ├── saves.rs
│   │       │               └── support.rs
│   │       └── mod.rs
│   ├── infra/
│   │   ├── database/
│   │   │   ├── mod.rs
│   │   │   └── sqlite/
│   │   │       ├── connection.rs
│   │   │       ├── mod.rs
│   │   │       └── schema.sql
│   │   └── mod.rs
│   └── main.rs
└── target/
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Com a gravação verificada, revise a abertura do banco, o esquema e a responsabilidade do adaptador.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
