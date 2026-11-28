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
  "Preparar o banco local e criar a tabela de tarefas",
  "Implementar o repositório Turso da feature de tarefas",
  "Conferir a gravação em um banco isolado nos testes",
]

const chapters = {
  declareOSuporteAoBanco: { id: "1-instale-o-suporte-ao-banco", title: "1. Declare o suporte ao banco" },
  declareOsModulosDoBanco: { id: "2-declare-os-modulos-da-infraestrutura", title: "2. Declare os módulos do banco" },
  abraOBancoEApliqueOEsquema: { id: "abra-o-banco-e-aplique-o-esquema", title: "3. Abra o banco e aplique o esquema" },
  declareOsModulosDoRepositorio: { id: "3-crie-a-tabela-e-implemente-a-gravacao", title: "4. Declare os módulos do repositório" },
  implementeAGravacaoNoTurso: { id: "implemente-a-gravacao-no-turso", title: "5. Implemente a gravação de tarefas no Turso" },
  implementeOContratoNoAdaptador: { id: "implemente-o-contrato-no-adaptador", title: "6. Implemente o contrato no adaptador" },
  prepareOBancoDeTestes: { id: "4-acrescente-e-rode-os-testes", title: "7. Prepare o banco em memória para os testes" },
  testeAGravacaoNoTurso: { id: "teste-a-gravacao-no-turso", title: "8. Escreva os testes de gravação no Turso" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "9. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "10. Confira sua árvore de arquivos" },
  review: { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
}

export default function TursoLesson() {
  const { lesson, total, pagination } = getLessonPage("04-turso")
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout
      breadcrumbs={breadcrumbs}
      navigation={lessonGroups}
      outline={[objectivesSection, ...Object.values(chapters)]}
    >
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>O caso de uso já pede para gravar tarefas. Primeiro vamos preparar a abertura do banco Turso. Depois vamos escrever o repositório que recebe esse banco e salva as tarefas.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
          <Chapter {...chapters.declareOSuporteAoBanco}>
            <p>Vamos usar o Toasty para abrir o Turso local e executar as operações do repositório. Substitua o <code>Cargo.toml</code> pelo manifesto completo abaixo.</p>
            <Subchapter id="cargo-toml" title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
uuid = { version = "1", features = ["v4"] }
toasty = { git = "https://github.com/tokio-rs/toasty.git", rev = "674e77a4547a353aee67f8635dd2f3f496d267c5", default-features = false, features = ["turso"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
`}</Code>
              <p>O campo <code>git</code> aponta para o repositório do Toasty e <code>rev</code> fixa a revisão usada na aula. Com <code>default-features = false</code>, podemos escolher só o driver de que precisamos. A feature <code>turso</code> habilita esse driver para acessar o banco local.</p>
              <p>O Cargo busca essa revisão quando você rodar <code>cargo test</code> no fim da aula, caso ela ainda não esteja no cache.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "toasty"]} />
          </Chapter>
          <Chapter {...chapters.declareOsModulosDoBanco}>
            <p>Antes de abrir o banco, declare os módulos que vão agrupar a conexão com o Turso em <code>src/infra/database</code>.</p>
            <Code language="bash">{`mkdir -p src/infra/database/turso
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
              <Code language="rust" path="src/infra/database/mod.rs" checkpoint>{`pub mod turso;
`}</Code>
              <p><code>database</code> registra o Turso como a tecnologia de banco usada neste projeto.</p>
            </Subchapter>
            <Subchapter id="src-infra-turso-mod-rs" title={<code>src/infra/database/turso/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/mod.rs" checkpoint>{`pub mod connection;
`}</Code>
              <p>O módulo <code>connection</code> expõe a função <code>open_database</code> para a aplicação e para os testes.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.abraOBancoEApliqueOEsquema}>
            <p>Com os módulos declarados, defina a tabela de tarefas e escreva a função que abre o banco e executa o esquema.</p>
            <Subchapter id="src-infra-turso-schema-sql" title={<code>src/infra/database/turso/schema.sql</code>}>
              <Code language="sql" path="src/infra/database/turso/schema.sql" checkpoint>{`CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT
);
`}</Code>
              <p>Cada linha em <code>tasks</code> tem um ID, um nome e uma descrição opcional. <code>PRIMARY KEY</code> impede a repetição do ID. <code>NOT NULL</code> exige ID e nome, enquanto a descrição pode ficar em <code>NULL</code> no banco. <code>IF NOT EXISTS</code> permite executar a criação ao reabrir a base.</p>
            </Subchapter>
            <Subchapter id="src-infra-turso-database-rs" title={<code>src/infra/database/turso/connection.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/connection.rs" checkpoint>{`use toasty::{Db, sql};

pub async fn open_database(path: &str) -> Result<Db, String> {
    let mut database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await
        .map_err(|error| format!("não foi possível abrir o banco {path}: {error}"))?;

    sql::statement(include_str!("schema.sql"))
        .exec(&mut database)
        .await
        .map_err(|error| {
            format!("não foi possível criar a tabela de tarefas em {path}: {error}")
        })?;

    Ok(database)
}
`}</Code>
              <p><code>open_database</code> abre o banco pelo caminho informado e executa o SQL que <code>include_str!</code> lê de <code>schema.sql</code>. A chamada <code>toasty::models!(crate::*)</code> reúne os modelos do Toasty declarados na crate. Vamos adicionar o modelo <code>TaskRow</code> no próximo capítulo. Se abrir o banco ou criar a tabela falhar, a mensagem contém o caminho e a causa original.</p>
            </Subchapter>
            <Glossary terms={["sql_schema", "include_str", "toasty", "async", "result", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.declareOsModulosDoRepositorio}>
            <p>Crie <code>src/features/task/infra/repositories/turso</code> para a implementação de <code>TaskRepository</code> feita com Turso. Uma implementação para outro banco pode ficar em outra pasta de <code>repositories</code> e cumprir o mesmo contrato. A implementação desta aula recebe o banco aberto no capítulo anterior.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/repositories/turso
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
              <Code language="rust" path="src/features/task/infra/repositories/mod.rs" checkpoint>{`pub mod turso;
`}</Code>
              <p>Esse arquivo registra <code>turso</code> como a implementação usada neste projeto.</p>
            </Subchapter>
            <Subchapter id="declare-o-modulo-turso-da-feature" title={<code>src/features/task/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/mod.rs">{`mod save_task;
mod task_row;

pub mod turso_task_repository;
`}</Code>
              <p>Cada declaração dá um lugar aos arquivos que vamos escrever. <code>pub mod turso_task_repository;</code> também deixa o repositório disponível para a montagem dos serviços.</p>
            </Subchapter>
            <Glossary terms={["modules", "trait"]} />
          </Chapter>
          <Chapter {...chapters.implementeAGravacaoNoTurso}>
            <p>Com os módulos declarados, escreva o modelo da linha e a função que transforma a tarefa em um comando de inserção.</p>
            <Subchapter id="src-features-task-infra-turso-task-row-rs" title={<code>src/features/task/infra/repositories/turso/task_row.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/task_row.rs" checkpoint>{`#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub struct TaskRow {
    #[key]
    id: String,
    name: String,
    description: Option<String>,
}
`}</Code>
              <p><code>TaskRow</code> representa uma linha da tabela. <code>toasty::Model</code> gera as operações do modelo para o Toasty. <code>#[table]</code> indica a tabela e <code>#[key]</code> marca o ID como chave.</p>
              <p>O <code>pub</code> permite que módulos irmãos, como <code>save_task</code>, importem <code>TaskRow</code>. O caminho passa por <code>mod task_row;</code>, declarado em <code>turso</code>. Os campos ficam privados e o código de gravação usa os métodos que o Toasty gera para montar o INSERT.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-save-task-rs" title={<code>src/features/task/infra/repositories/turso/save_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/save_task.rs" checkpoint>{`use toasty::Db;

use crate::features::task::domain::task::Task;

use crate::features::task::infra::repositories::turso::task_row::TaskRow;

pub async fn save_task(database: &Db, task: &Task) -> Result<(), String> {
    let mut database = database.clone();
    let mut insert = TaskRow::create()
        .id(task.id.as_str())
        .name(task.name.as_str());

    if let Some(description) = task.description.as_deref() {
        insert = insert.description(description);
    }

    insert
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível salvar a tarefa".to_string())?;

    Ok(())
}
`}</Code>
              <p><code>TaskRow::create()</code> monta o INSERT. Quando existe descrição, o código fornece esse texto. Quando ela está ausente, o banco guarda <code>NULL</code>. Clonar o <code>Db</code> dá outro acesso ao mesmo banco.</p>
            </Subchapter>
            <Glossary terms={["toasty", "clone", "option", "async", "map_err", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.implementeOContratoNoAdaptador}>
            <p>Agora que a função SQL consegue salvar a tarefa, faça <code>TursoTaskRepository</code> implementar o contrato da aplicação e delegar a gravação a essa função.</p>
            <Subchapter id="src-features-task-infra-turso-turso-task-repository-rs" title={<code>src/features/task/infra/repositories/turso/turso_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::repositories::turso::save_task::save_task,
};

use toasty::Db;

pub struct TursoTaskRepository {
    database: Db,
}

impl TursoTaskRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}

impl TaskRepository for TursoTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }
}
`}</Code>
              <p>O adaptador guarda o <code>Db</code> e implementa a trait da aplicação. Quando recebe <code>save</code>, delega a gravação para a função que acabamos de escrever.</p>
            </Subchapter>
            <Glossary terms={["trait", "toasty", "ownership"]} />
          </Chapter>
          <Chapter {...chapters.prepareOBancoDeTestes}>
            <p>Antes de testar a gravação, prepare uma função de apoio que abra um banco em memória para cada cenário.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/repositories/turso/tests
`}</Code>
            <p>Os testes de persistência vão ficar junto do adaptador, em arquivos por operação.</p>
            <Subchapter id="src-features-task-infra-turso-mod-rs" title={<code>src/features/task/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/mod.rs" checkpoint>{`mod save_task;
mod task_row;

pub mod turso_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Carregue o módulo <code>tests</code> somente ao compilar os testes.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-mod-rs" title={<code>src/features/task/infra/repositories/turso/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/mod.rs" checkpoint>{`mod saves;
mod support;
`}</Code>
              <p>Declare os testes de salvamento e o arquivo de apoio.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-support-rs" title={<code>src/features/task/infra/repositories/turso/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/support.rs" checkpoint>{`use crate::infra::database::turso::connection::open_database;
use toasty::Db;

pub async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco de teste deveria abrir")
}
`}</Code>
              <p><code>:memory:</code> abre um banco em memória para cada cenário.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "modules", "memory_db", "async", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.testeAGravacaoNoTurso}>
            <p>Com um banco em memória disponível para cada teste, confira as descrições salvas e o erro ao gravar um identificador repetido.</p>
            <Subchapter id="src-features-task-infra-turso-tests-saves-rs" title={<code>src/features/task/infra/repositories/turso/tests/saves.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/saves.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

use crate::features::task::infra::repositories::turso::tests::support::test_database;

async fn save_and_check(description: Option<String>) {
    let mut database = test_database().await;
    let repository = TursoTaskRepository::new(database.clone());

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

    let rows = toasty::sql::query("SELECT id, name, description FROM tasks")
        .exec(&mut database)
        .await
        .expect("a consulta deveria funcionar");

    assert_eq!(rows.len(), 1);
    let fields = rows[0].as_record_unwrap();
    assert_eq!(fields[0], toasty::stmt::Value::from(task.id));
    assert_eq!(fields[1], toasty::stmt::Value::from(task.name));
    assert_eq!(fields[2], toasty::stmt::Value::from(task.description));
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

    let repository = TursoTaskRepository::new(database);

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
              <p>Os testes gravam pelo repositório e leem as colunas para conferir descrição preenchida, vazia ou ausente. O último cenário prova que repetir um ID gera erro.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sql_schema", "tokio", "tests", "unwrap", "option"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os cenários de gravação escritos, rode a suíte dentro de <code>tasks-api</code> e compare o total com o esperado.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resumo deve mostrar <strong>17 testes aprovados</strong>, incluindo as 4 verificações de gravação no Turso.</p>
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
│   │       │       └── test_repository.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   └── task.rs
│   │       ├── infra/
│   │       │   ├── mod.rs
│   │       │   └── repositories/
│   │       │       ├── mod.rs
│   │       │       └── turso/
│   │       │           ├── mod.rs
│   │       │           ├── save_task.rs
│   │       │           ├── task_row.rs
│   │       │           ├── tests/
│   │       │           │   ├── mod.rs
│   │       │           │   ├── saves.rs
│   │       │           │   └── support.rs
│   │       │           └── turso_task_repository.rs
│   │       └── mod.rs
│   ├── infra/
│   │   ├── mod.rs
│   │   └── database/
│   │       ├── mod.rs
│   │       └── turso/
│   │           ├── connection.rs
│   │           ├── mod.rs
│   │           └── schema.sql
│   └── main.rs
└── target/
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
