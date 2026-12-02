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
  "Injetar repositórios e hasher nos casos de uso",
  "Testar a montagem da aplicação"
]

const chapters = [
  { id: "declare-os-modulos", title: "1. Declare os serviços de usuários" },
  { id: "conecte-cadastro-e-login-aos-adaptadores", title: "2. Conecte cadastro e login aos adaptadores" },
  { id: "conecte-listas-e-tarefas-aos-repositorios", title: "3. Conecte listas e tarefas aos repositórios" },
  { id: "confira-a-etapa-antes-de-continuar", title: "4. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "5. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "6. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("services")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Cada caso de uso já pode usar o repositório real. Vamos centralizar a montagem antes de escrever os handlers. Assim o HTTP vai chamar serviços prontos, com o mesmo pool de conexões.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Onde os casos de uso ganham dependências reais</p>
            <ol class="grid gap-1">
              <li>Crie adaptadores a partir do pool.</li>
              <li>Entregue a cada caso de uso os contratos de que ele precisa.</li>
              <li>Use os serviços para conferir a integração entre camadas.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Comece pela feature de usuários. Registre <code>services</code> no módulo de infraestrutura para ligar cadastro e login aos adaptadores no próximo capítulo.</p>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>argon2_password_hasher</code>, <code>repositories</code>, <code>services</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/mod.rs" checkpoint>{`pub mod argon2_password_hasher;
pub mod repositories;
pub mod services;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>argon2_password_hasher</code>, <code>repositories</code>, <code>services</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Os dois casos usam o mesmo repositório e o mesmo algoritmo. O teste comprova que o hash produzido no cadastro é recuperado na consulta e verificado no login.</p>
            <Subchapter title={<code>src/features/user/infra/services.rs</code>}>
              <p>O caso de uso já depende de um contrato. Ligue-o ao adaptador concreto num ponto de montagem que poderá ser compartilhado com os handlers.</p>
              <Code language="rust" path="src/features/user/infra/services.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::user::{
    app::usecases::{sign_in::SignIn, sign_up::SignUp},
    infra::{
        argon2_password_hasher::hasher::Argon2PasswordHasher,
        repositories::sqlite::sqlite_user_repository::SqliteUserRepository,
    },
};

pub struct UserServices {
    pub sign_up: SignUp<SqliteUserRepository, Argon2PasswordHasher>,
    pub sign_in: SignIn<SqliteUserRepository, Argon2PasswordHasher>,
}

impl UserServices {
    pub fn new(pool: SqlitePool) -> Self {
        let repository = SqliteUserRepository::new(pool);

        Self {
            sign_up: SignUp::new(repository.clone(), Argon2PasswordHasher),
            sign_in: SignIn::new(
                repository,
                Argon2PasswordHasher,
                Argon2PasswordHasher::fallback_hash(),
            ),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::user::{
            app::{
                interfaces::{
                    password_hasher::{PasswordHasher, PasswordVerification},
                    user_repository::UserRepository,
                },
                usecases::{
                    sign_in::{SignInCommand, SignInError},
                    sign_up::SignUpCommand,
                },
            },
            domain::{user_email::UserEmail, user_name::UserName, user_password::UserPassword},
            infra::{
                argon2_password_hasher::hasher::Argon2PasswordHasher,
                repositories::sqlite::sqlite_user_repository::SqliteUserRepository,
                services::UserServices,
            },
        },
        infra::database::sqlite::open_database,
    };

    #[tokio::test]
    async fn creates_user_and_persists_a_verifiable_hash() {
        let pool = open_database(":memory:").await.unwrap();
        let services = UserServices::new(pool.clone());
        let repository = SqliteUserRepository::new(pool);
        let email = UserEmail::try_from("  Maria@Example.COM  ".to_string()).unwrap();
        let password = UserPassword::try_from("  minha-senha  ".to_string()).unwrap();

        let created = services
            .sign_up
            .execute(SignUpCommand {
                name: UserName::try_from("Maria Silva".to_string()).unwrap(),
                email: email.clone(),
                password: password.clone(),
            })
            .await
            .expect("o cadastro deveria funcionar");

        let saved = repository
            .find_by_email(&email)
            .await
            .expect("a consulta deveria funcionar")
            .expect("o usuário deveria estar no banco");

        assert_eq!(saved.id, created.id);
        assert_eq!(saved.name.as_str(), "Maria Silva");
        assert_eq!(saved.email.as_str(), "maria@example.com");
        assert_eq!(saved.password_hash.as_str(), created.password_hash.as_str());
        assert!(saved.password_hash.as_str().starts_with("$argon2id$"));

        let verification = Argon2PasswordHasher
            .verify(&password, &saved.password_hash)
            .await
            .expect("o hash persistido deveria ser válido");

        assert_eq!(verification, PasswordVerification::Matches);
    }

    #[tokio::test]
    async fn signs_in_with_the_password_saved_by_sign_up() {
        let pool = open_database(":memory:").await.unwrap();
        let services = UserServices::new(pool);
        let password = UserPassword::try_from("  minha-senha  ".to_string()).unwrap();

        let user = services
            .sign_up
            .execute(SignUpCommand {
                name: UserName::try_from("Maria Silva".to_string()).unwrap(),
                email: UserEmail::try_from("maria@example.com".to_string()).unwrap(),
                password: password.clone(),
            })
            .await
            .expect("o cadastro deveria funcionar");

        let email = UserEmail::try_from("  MARIA@EXAMPLE.COM  ".to_string()).unwrap();
        let id = services
            .sign_in
            .execute(SignInCommand {
                email: email.clone(),
                password,
            })
            .await
            .expect("a senha original deveria autenticar");

        assert_eq!(id, user.id);

        let result = services
            .sign_in
            .execute(SignInCommand {
                email,
                password: UserPassword::try_from("minha-senha".to_string()).unwrap(),
            })
            .await;

        assert!(matches!(result, Err(SignInError::InvalidCredentials)));
    }
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>creates_user_and_persists_a_verifiable_hash</code>, <code>signs_in_with_the_password_saved_by_sign_up</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="rust" title="Siga o cadastro e o login pelo mesmo banco">{`// Trecho das asserções: compare a conta retornada e a que o banco guardou.
assert_eq!(saved.id, created.id);
assert_eq!(saved.password_hash.as_str(), created.password_hash.as_str());
assert!(saved.password_hash.as_str().starts_with("$argon2id$"));
`}</CodeExample>
            <p>A montagem injeta o repositório SQLite e o adaptador Argon2id. Cada caso de uso continua dependendo dos contratos definidos na aplicação.</p>
            <Glossary terms={["trait", "clone", "argon2id", "tests"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Comece pelo serviço de listas, que o teste de tarefas usa para criar uma lista real. Passe o pool aos serviços e confira se eles observam os mesmos dados.</p>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>repositories</code>, <code>services</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod repositories;
pub mod services;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>repositories</code>, <code>services</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/services.rs</code>}>
              <p>O caso de uso já depende de um contrato. Ligue-o ao adaptador concreto num ponto de montagem que poderá ser compartilhado com os handlers.</p>
              <Code language="rust" path="src/features/list/infra/services.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::list::{
    app::usecases::{
        create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
        update_list::UpdateList,
    },
    infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
};

pub struct ListServices {
    pub create: CreateList<SqliteListRepository>,
    pub get: GetList<SqliteListRepository>,
    pub list: ListLists<SqliteListRepository>,
    pub update: UpdateList<SqliteListRepository>,
    pub delete: DeleteList<SqliteListRepository>,
}

impl ListServices {
    pub fn new(pool: SqlitePool) -> Self {
        let repository = || SqliteListRepository::new(pool.clone());

        Self {
            create: CreateList::new(repository()),
            get: GetList::new(repository()),
            list: ListLists::new(repository()),
            update: UpdateList::new(repository()),
            delete: DeleteList::new(repository()),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::list::{domain::list_name::ListName, infra::services::*},
        infra::database::sqlite::test_support::owned_test_database,
        shared::test_support::test_user_id,
    };

    #[tokio::test]
    async fn creates_and_persists_a_list_through_services() {
        let database = owned_test_database().await;
        let services = ListServices::new(database.clone());
        let list = services
            .create
            .execute(
                test_user_id(),
                ListName::try_from("Compras".to_owned()).unwrap(),
            )
            .await
            .unwrap();
        let saved_name: String = sqlx::query_scalar("SELECT name FROM lists WHERE id = ?1")
            .bind(list.id.to_string())
            .fetch_one(&database)
            .await
            .unwrap();
        assert_eq!(saved_name, "Compras");
    }
}
`}</Code>
              <p>O teste <code>creates_and_persists_a_list_through_services</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>repositories</code>, <code>services</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
pub mod services;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>repositories</code>, <code>services</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/services.rs</code>}>
              <p>O caso de uso já depende de um contrato. Ligue-o ao adaptador concreto num ponto de montagem que poderá ser compartilhado com os handlers.</p>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<SqliteTaskRepository>,
    pub list: ListTasks<SqliteTaskRepository>,
    pub update: UpdateTask<SqliteTaskRepository>,
    pub delete: DeleteTask<SqliteTaskRepository>,
}

impl TaskServices {
    pub fn new(pool: SqlitePool) -> Self {
        let repository = || SqliteTaskRepository::new(pool.clone());

        Self {
            create: CreateTask::new(repository()),
            list: ListTasks::new(repository()),
            update: UpdateTask::new(repository()),
            delete: DeleteTask::new(repository()),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::ListServices},
            task::{
                app::usecases::create_task::CreateTaskCommand, domain::task_name::TaskName,
                infra::services::*,
            },
        },
        infra::database::sqlite::test_support::owned_test_database,
        shared::test_support::test_user_id,
    };

    #[tokio::test]
    async fn create_and_list_services_share_the_same_database() {
        let database = owned_test_database().await;
        let lists = ListServices::new(database.clone());
        let list = lists
            .create
            .execute(
                test_user_id(),
                ListName::try_from("Escola".to_string()).unwrap(),
            )
            .await
            .unwrap();
        let services = TaskServices::new(database);
        let created = services
            .create
            .execute(
                test_user_id(),
                CreateTaskCommand {
                    list_id: list.id,
                    name: TaskName::try_from("Estudar".to_string()).unwrap(),
                    description: None,
                },
            )
            .await
            .unwrap();
        let page = services
            .list
            .execute(test_user_id(), list.id, Default::default())
            .await
            .unwrap();
        assert_eq!(page.items.len(), 1);
        assert_eq!(page.items[0].id, created.id);
        assert_eq!(page.items[0].list_id, list.id);
        assert_eq!(page.items[0].name, created.name);
        assert_eq!(page.items[0].description, created.description);
        assert!(!page.has_more);
    }
}
`}</Code>
              <p>O teste <code>create_and_list_services_share_the_same_database</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <CodeExample language="text" title="O que é compartilhado entre os serviços">{`pool SQLite → adaptador de listas → casos de uso de listas
           → adaptador de tarefas → casos de uso de tarefas
`}</CodeExample>
            <p>Clonar um handle do pool dá acesso ao mesmo conjunto de conexões. Cada adaptador lida com seus tipos e consultas.</p>
            <Glossary terms={["sqlx", "connection_pool", "clone", "tests"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 150 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/list/infra/
├── mod.rs
└── services.rs
src/features/task/infra/
├── mod.rs
└── services.rs
src/features/user/infra/
├── mod.rs
└── services.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
