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
  "Gerar um identificador ao criar a tarefa",
  "Montar o caso de uso que usa a trait TaskRepository",
  "Testar criação, entradas inválidas e falha de gravação",
]

const chapters = {
  prepareOIdentificador: { id: "1-prepare-o-identificador", title: "1. Prepare o identificador" },
  crieOCasoDeUso: { id: "2-crie-o-caso-de-uso", title: "2. Crie o caso de uso" },
  prepareOsTestes: { id: "3-acrescente-e-rode-os-testes", title: "3. Prepare os testes do caso de uso" },
  monteORepositorioEmMemoria: { id: "4-monte-o-repositorio-em-memoria", title: "4. Monte o repositório em memória" },
  escrevaOsTestesDaCriacao: { id: "5-teste-a-criacao-de-tarefas", title: "5. Escreva os testes da criação de tarefas" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "6. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "4-confira-sua-arvore-de-arquivos", title: "7. Confira sua árvore de arquivos" },
  review: { id: "confira-sua-compreensao", title: "8. Confira sua compreensão" },
}

export default function CreateUsecaseLesson() {
  const { lesson, total, pagination } = getLessonPage("03-create-usecase")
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
          <p>Vamos escrever a operação que cria uma tarefa e pede para salvá-la. Primeiro vamos montar a operação. Depois, vamos testá-la com um repositório em memória.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Quando um arquivo reaparecer, substitua seu conteúdo pela versão completa mostrada no passo.</p>
          <Chapter {...chapters.prepareOIdentificador}>
            <p>Cada tarefa precisa de um identificador próprio. Declare <code>uuid</code> na seção <code>[dependencies]</code> do <code>Cargo.toml</code> para gerar esse identificador.</p>
            <Subchapter id="cargo-toml-uuid" title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml">{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
uuid = { version = "1", features = ["v4"] }
`}</Code>
              <p>Uma feature habilita uma capacidade da biblioteca. Em <code>uuid</code>, <code>v4</code> disponibiliza <code>Uuid::new_v4()</code> para gerar IDs aleatórios.</p>
              <p>Salve o manifesto e continue com o código. Ao rodar <code>cargo test</code> no fim da aula, o Cargo resolve as versões, baixa o que ainda não estiver no cache e compila as dependências. O <code>Cargo.lock</code> guarda as versões exatas escolhidas.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "uuid"]} />
          </Chapter>
          <Chapter {...chapters.crieOCasoDeUso}>
            <p>Com o gerador de identificadores disponível, declare os módulos e escreva a operação que valida e salva a tarefa.</p>
            <Code language="bash">{`mkdir -p src/features/task/app/usecases
`}</Code>
            <p>O comando cria a pasta dos casos de uso dentro da aplicação, onde já temos as interfaces.</p>
            <Subchapter id="src-features-task-app-mod-rs" title={<code>src/features/task/app/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/mod.rs" checkpoint>{`pub mod interfaces;
pub mod usecases;
`}</Code>
              <p><code>pub mod usecases;</code> permite que as outras camadas acessem o caso de uso pelo módulo da aplicação. O contrato continua em <code>interfaces</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-app-usecases-mod-inicial" title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs">{`pub mod create_task;
`}</Code>
              <p><code>pub mod create_task;</code> declara o arquivo do caso de uso e o deixa acessível para a montagem do serviço.</p>
            </Subchapter>
            <Subchapter id="implemente-create-task-rs" title={<code>src/features/task/app/usecases/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/create_task.rs" checkpoint>{`use uuid::Uuid;

use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, name: String, description: Option<String>) -> Result<Task, String> {
        let id = Uuid::new_v4().to_string();

        let task = Task::new(id, name, description)?;

        self.repository.save(&task).await?;

        Ok(task)
    }
}
`}</Code>
              <p>Em <code>CreateTask&lt;R&gt;</code>, <code>R</code> é o tipo de repositório escolhido quando chamamos <code>new</code>. A restrição <code>R: TaskRepository</code> garante que o tipo sabe salvar a tarefa.</p>
              <p>Em <code>execute</code>, geramos o identificador, chamamos <code>Task::new</code> e pedimos ao repositório que grave a tarefa. O primeiro <code>?</code> devolve um erro de validação. O <code>?</code> depois de <code>.await</code> devolve uma falha de gravação. Só chegamos a <code>Ok(task)</code> quando as duas etapas dão certo.</p>
            </Subchapter>
            <Glossary terms={["generics", "trait", "ownership", "uuid", "async", "result", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.prepareOsTestes}>
            <p>O caso de uso já está pronto. Substitua o manifesto pela versão abaixo para declarar o Tokio como dependência de desenvolvimento. Em seguida, declare o módulo de apoio aos testes.</p>
            <Subchapter id="cargo-toml" title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
`}</Code>
              <p>A seção <code>[dev-dependencies]</code> inclui o Tokio na compilação dos testes. A feature <code>macros</code> disponibiliza <code>#[tokio::test]</code>, e <code>rt</code> habilita o runtime que executa as funções assíncronas.</p>
            </Subchapter>
            <p>Crie a pasta que vai reunir os testes dos casos de uso.</p>
            <Code language="bash">{`mkdir -p src/features/task/app/usecases/tests
`}</Code>
            <p>A pasta recebe um arquivo por operação e um arquivo de apoio compartilhado.</p>
            <Subchapter id="src-features-task-app-usecases-mod-rs" title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs" checkpoint>{`pub mod create_task;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>#[cfg(test)]</code> carrega o módulo <code>tests</code> apenas ao compilar os testes.</p>
            </Subchapter>
            <Subchapter id="src-features-task-app-usecases-tests-mod-rs" title={<code>src/features/task/app/usecases/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/mod.rs" checkpoint>{`mod create_task;
mod support;
`}</Code>
              <p>Declare o arquivo dos cenários de criação e o de apoio. Vamos escrever o apoio no próximo capítulo.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "tokio", "cfg_test", "modules"]} />
          </Chapter>
          <Chapter {...chapters.monteORepositorioEmMemoria}>
            <p>Vamos implementar <code>TaskRepository</code> em memória para observar o que o caso de uso grava e simular falhas.</p>
            <Subchapter id="src-features-task-app-usecases-test-repository-rs" title={<code>src/features/task/app/usecases/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/support.rs" checkpoint>{`use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};
use std::sync::{Arc, Mutex};

#[derive(Clone, Default)]
pub struct InMemoryTaskRepository {
    pub tasks: Arc<Mutex<Vec<Task>>>,
    pub fail_on_save: bool,
}

impl TaskRepository for InMemoryTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        if self.fail_on_save {
            return Err("falha simulada ao salvar a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();

        tasks.push(task.clone());

        Ok(())
    }
}
`}</Code>
              <p>Este repositório implementa o contrato com um vetor em memória. <code>Mutex</code> protege o vetor durante a leitura e a escrita. <code>lock().unwrap()</code> obtém acesso ao vetor e faz o teste falhar se o bloqueio estiver comprometido.</p>
              <p>Queremos entregar um repositório ao caso de uso e continuar conferindo o vetor no teste. <code>Arc</code> permite que os dois compartilhem o mesmo vetor. <code>#[derive(Clone)]</code> permite chamar <code>repository.clone()</code> para obter outro acesso aos mesmos dados. <code>#[derive(Default)]</code> permite chamar <code>InMemoryTaskRepository::default()</code>, que começa com vetor vazio e falhas desativadas.</p>
              <p>O campo <code>fail_on_save</code> permite simular um erro de gravação. <code>save</code> clona a tarefa quando precisa armazená-la, porque recebe apenas uma referência.</p>
            </Subchapter>
            <Glossary terms={["test_double", "arc", "mutex", "vec", "clone", "default", "as_ref", "unwrap", "ownership", "result"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOsTestesDaCriacao}>
            <p>Com o repositório em memória pronto, substitua <code>create_task.rs</code> pela versão completa, que inclui os testes da criação.</p>
            <Subchapter id="src-features-task-app-usecases-create-task-rs" title={<code>src/features/task/app/usecases/tests/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/create_task.rs" checkpoint>{`use uuid::Uuid;

use crate::features::task::app::usecases::{
    create_task::CreateTask, tests::support::InMemoryTaskRepository,
};

#[tokio::test]
async fn creates_and_saves_a_valid_task() {
    let repository = InMemoryTaskRepository::default();
    let usecase = CreateTask::new(repository.clone());

    let task = usecase
        .execute(
            "  Estudar Rust  ".to_string(),
            Some("Ler sobre ownership".to_string()),
        )
        .await
        .expect("a tarefa deveria ser criada");

    Uuid::parse_str(&task.id).expect("o identificador deveria ser um UUID válido");

    assert_eq!(task.name, "Estudar Rust");
    assert_eq!(task.description, Some("Ler sobre ownership".to_string()));

    let saved_tasks = repository.tasks.lock().unwrap();

    assert_eq!(saved_tasks.len(), 1);
    assert_eq!(saved_tasks[0].id, task.id);
    assert_eq!(saved_tasks[0].name, task.name);
    assert_eq!(saved_tasks[0].description, task.description);
}

#[tokio::test]
async fn rejects_invalid_name_without_saving() {
    let repository = InMemoryTaskRepository::default();
    let usecase = CreateTask::new(repository.clone());

    let result = usecase.execute("   ".to_string(), None).await;

    assert!(result.is_err());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn rejects_invalid_description_without_saving() {
    let repository = InMemoryTaskRepository::default();
    let usecase = CreateTask::new(repository.clone());

    let result = usecase
        .execute("Estudar Rust".to_string(), Some("a".repeat(5_001)))
        .await;

    assert!(result.is_err());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn returns_repository_failure() {
    let repository = InMemoryTaskRepository {
        fail_on_save: true,
        ..Default::default()
    };

    let usecase = CreateTask::new(repository.clone());

    let result = usecase.execute("Estudar Rust".to_string(), None).await;

    assert_eq!(result.unwrap_err(), "falha simulada ao salvar a tarefa");

    assert!(repository.tasks.lock().unwrap().is_empty());
}
`}</Code>
              <p>O primeiro cenário chama a criação e confere tanto a tarefa devolvida quanto a gravada. O teste guarda o repositório original e entrega um clone a <code>CreateTask</code>. Os dois acessam o mesmo vetor, então podemos verificar a gravação depois da chamada.</p>
              <p>Os outros cenários conferem que nomes e descrições inválidos deixam o vetor vazio e que uma falha simulada de gravação chega ao chamador. <code>#[tokio::test]</code> executa cada função assíncrona em um runtime de teste.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "tokio", "tests", "unwrap", "test_double", "as_ref", "result"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Agora rode a suíte na raiz de <code>tasks-api</code> para conferir os testes de domínio e do caso de uso juntos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Procure <strong>13 testes aprovados</strong>. Os 9 primeiros continuam conferindo o domínio. Os 4 novos exercitam a criação.</p>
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
│   │       └── mod.rs
│   └── main.rs
└── target/
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Com a criação testada, revise de onde vem o ID, quando a tarefa é validada e o papel do repositório em memória.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
