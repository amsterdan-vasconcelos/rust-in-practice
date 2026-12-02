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
  "Mapear os registros de usuário para o domínio",
  "Traduzir duplicata e falhas de gravação"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie a pasta do repositório" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "prepare-o-mapeamento-e-os-erros", title: "3. Prepare o mapeamento e os erros" },
  { id: "implemente-as-operacoes-do-contrato", title: "4. Implemente as operações do contrato" },
  { id: "prepare-os-modulos-de-teste", title: "5. Prepare a pasta e os módulos de teste" },
  { id: "teste-o-comportamento-no-banco-real", title: "6. Teste o comportamento no banco real" },
  { id: "confira-a-etapa-antes-de-continuar", title: "7. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "8. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "9. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("user-sqlite")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>O caso de uso já sabe o que pedir ao repositório. Agora vamos gravar e consultar as contas no SQLite com e-mail único e senha representada pelo hash.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Da consulta SQL ao usuário do domínio</p>
            <ol class="grid gap-1">
              <li>Converta a linha do banco em tipos validados.</li>
              <li>Grave a conta e consulte pelo e-mail.</li>
              <li>Meça a diferença entre duplicata, ausência e falha.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na raiz do projeto, crie a pasta que vai receber o adaptador SQLite da feature.</p>
            <Code language="bash">{`mkdir -p src/features/user/infra/repositories/sqlite
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>argon2_password_hasher</code>, <code>repositories</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/mod.rs" checkpoint>{`pub mod argon2_password_hasher;
pub mod repositories;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>argon2_password_hasher</code>, <code>repositories</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>sqlite</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/repositories/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>sqlite</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>find_user_by_email</code>, <code>save_user</code>, <code>user_row</code>, <code>sqlite_user_repository</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/mod.rs">{`mod error;
mod find_user_by_email;
mod save_user;
mod user_row;

pub mod sqlite_user_repository;
`}</Code>
              <p>Declare os módulos do adaptador. Comece a implementação pelos erros e pela conversão das linhas.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Comece pela tradução de erros e pelos tipos de linha. Cada consulta vai usar ? depois de await. Para isso, o compilador já precisa saber como converter um sqlx::Error em UserRepositoryError.</p>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/error.rs</code>}>
              <p>Os casos de uso esperam erros do contrato. Converta as falhas do SQL antes de usar o operador de propagação nas operações do repositório.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/error.rs" checkpoint>{`use crate::{
    features::user::app::interfaces::user_repository::UserRepositoryError,
    infra::database::sqlite::sql::{QueryFailure, classify},
};

impl From<sqlx::Error> for UserRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
`}</Code>
              <p>O adaptador converte o erro do SQLx no erro de persistência da camada de aplicação de usuário. Por isso uma query pode usar ? depois do await e manter a causa disponível.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/user_row.rs</code>}>
              <p>O SQLite devolve os campos em tipos compatíveis com suas colunas. Crie um tipo de leitura que possa transformar a linha em valores válidos do domínio.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/user_row.rs" checkpoint>{`use crate::features::user::{
    app::interfaces::user_repository::UserRepositoryError,
    domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password_hash::UserPasswordHash,
    },
};

#[derive(sqlx::FromRow)]
pub struct UserRow {
    id: String,
    name: String,
    email: String,
    password_hash: String,
}

impl UserRow {
    pub fn into_user(self) -> Result<User, UserRepositoryError> {
        let id: UserId = self
            .id
            .parse()
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        let name = UserName::try_from(self.name)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        let email = UserEmail::try_from(self.email)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        let password_hash = UserPasswordHash::try_from(self.password_hash)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        Ok(User {
            id,
            name,
            email,
            password_hash,
        })
    }
}
`}</Code>
              <p>FromRow lê as colunas do SQLite e constrói a representação de usuário. Em seguida, o método de conversão valida os campos com os tipos de domínio. Assim um registro antigo ou corrompido pode produzir um erro controlado.</p>
            </Subchapter>
            <CodeExample language="text" title="A linha usa tipos do SQLite, a entidade usa tipos do domínio">{`SQLite: id em texto, nome, e-mail, hash
      ↓ FromRow + conversão dos campos
Rust: UserId, UserName, UserEmail, UserPasswordHash
`}</CodeExample>
            <p>Ler uma linha bem-formada para SQL não garante que o conteúdo forme um usuário válido. A segunda conversão aplica os tipos do domínio.</p>
            <Glossary terms={["sqlx", "fallible_conversion", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Salvar registra a conta. Consultar por e-mail devolve a conta correspondente quando existir. Monte o adaptador depois que as duas operações estiverem prontas.</p>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/save_user.rs</code>}>
              <p>Na gravação, os campos recebidos da aplicação precisam chegar ao banco em parâmetros. Observe como o repositório devolve o resultado da escrita.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/save_user.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepositoryError},
    domain::user::User,
};

pub async fn save_user(
    pool: &SqlitePool,
    user: &User,
) -> Result<SaveUserOutcome, UserRepositoryError> {
    let affected = sqlx::query(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(email) DO NOTHING",
    )
    .bind(user.id.to_string())
    .bind(user.name.as_str())
    .bind(user.email.as_str())
    .bind(user.password_hash.as_str())
    .execute(pool)
    .await?;

    Ok(if affected.rows_affected() > 0 {
        SaveUserOutcome::Created
    } else {
        SaveUserOutcome::EmailAlreadyExists
    })
}
`}</Code>
              <p>A escrita usa o e-mail normalizado e o hash. Se a unicidade for violada, o adaptador reconhece a duplicata para que o caso de uso possa devolver seu próprio resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/find_user_by_email.rs</code>}>
              <p>A leitura começa pelas condições da consulta. Em seguida, acompanhe como o código distingue uma linha retornada, uma lista de resultados e uma falha de persistência.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/find_user_by_email.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::user::{
    app::interfaces::user_repository::UserRepositoryError,
    domain::{user::User, user_email::UserEmail},
    infra::repositories::sqlite::user_row::UserRow,
};

pub async fn find_user_by_email(
    pool: &SqlitePool,
    email: &UserEmail,
) -> Result<Option<User>, UserRepositoryError> {
    let row = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, password_hash FROM users WHERE email = ?1",
    )
    .bind(email.as_str())
    .fetch_optional(pool)
    .await?;

    row.map(UserRow::into_user).transpose()
}
`}</Code>
              <p>O e-mail recebido pelo contrato já foi validado. A consulta usa parâmetro em vez de concatenar texto e reconstrói a conta quando há uma linha correspondente.</p>
            </Subchapter>
            <CodeExample language="rust" title="Resultados distintos de uma consulta pelo e-mail">{`// Depois de fetch_optional, row é Option<UserRow>.
let user = row.map(UserRow::into_user).transpose()?;
// Nenhuma linha vira None. Uma linha inválida propaga o erro.
`}</CodeExample>
            <p>O <code>map</code> só chama <code>into_user</code> se houver linha. A conversão pode falhar, então <code>transpose</code> põe o <code>Result</code> por fora. O operador <code>?</code> propaga essa falha e deixa <code>Option&lt;User&gt;</code> nos casos sem erro.</p>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/sqlite_user_repository.rs</code>}>
              <p>As operações SQL já estão separadas em funções. Monte o adaptador que guarda o pool e encaminha cada método do contrato à função apropriada.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/sqlite_user_repository.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    domain::{user::User, user_email::UserEmail},
    infra::repositories::sqlite::{find_user_by_email::find_user_by_email, save_user::save_user},
};

#[derive(Clone)]
pub struct SqliteUserRepository {
    pool: SqlitePool,
}

impl SqliteUserRepository {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

impl UserRepository for SqliteUserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError> {
        save_user(&self.pool, user).await
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        find_user_by_email(&self.pool, email).await
    }
}
`}</Code>
              <p>Esta estrutura guarda o SqlitePool compartilhável. A implementação da trait distribui cada método para a função que contém a operação do banco. O caso de uso pode continuar dependendo só do contrato.</p>
            </Subchapter>
            <Glossary terms={["sql_parameters", "trait", "result", "option"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Com as consultas e o adaptador prontos, prepare os arquivos usados para testar o banco real.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/user/infra/repositories/sqlite/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/features/user/infra/repositories/sqlite/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/mod.rs</code>}>
              <p>Registre <code>error</code>, <code>find_user_by_email</code>, <code>save_user</code>, <code>user_row</code>, <code>sqlite_user_repository</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/mod.rs" checkpoint>{`mod error;
mod find_user_by_email;
mod save_user;
mod user_row;

pub mod sqlite_user_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com <code>#[cfg(test)]</code> e o módulo <code>tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>queries</code>, <code>saves</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod queries;
mod saves;
mod support;
`}</Code>
              <p>Declare os cenários e o módulo de apoio. O próximo capítulo começa pela preparação da base de dados usada pelos testes.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Use uma base em memória para conferir gravação, unicidade e reconstrução da entidade. O teste pode verificar o hash sem precisar registrar a senha em texto.</p>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/tests/support.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::user::domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password_hash::UserPasswordHash,
    },
    infra::database::sqlite::open_database,
};

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco deveria abrir")
}

pub fn user(email: &str) -> User {
    User {
        id: UserId::new(),
        name: UserName::try_from("Maria Silva".to_string()).unwrap(),
        email: UserEmail::try_from(email.to_string()).unwrap(),
        password_hash: UserPasswordHash::try_from("hash-opaco-de-teste".to_string()).unwrap(),
    }
}

pub fn assert_sqlx_cause(error: &impl std::error::Error) {
    let mut causes = std::iter::successors(error.source(), |&cause| cause.source());
    assert!(
        causes.any(|cause| cause.is::<sqlx::Error>()),
        "a cadeia deveria preservar o erro original do SQLx"
    );
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/tests/queries.rs</code>}>
              <p>Monte linhas conhecidas para conferir quais voltam da consulta. Inclua casos sem resultado e dados que precisam ficar fora do filtro.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/tests/queries.rs" checkpoint>{`use crate::features::user::{
    app::interfaces::user_repository::{UserRepository, UserRepositoryError},
    domain::{
        user_email::{UserEmail, UserEmailError},
        user_id::UserId,
        user_name::UserNameError,
        user_password_hash::UserPasswordHashError,
    },
    infra::repositories::sqlite::{
        sqlite_user_repository::SqliteUserRepository,
        tests::support::{assert_sqlx_cause, test_database, user},
        user_row::UserRow,
    },
};

#[tokio::test]
async fn finds_user_by_normalized_email_with_hash() {
    let pool = test_database().await;
    let repository = SqliteUserRepository::new(pool);

    let first = user("maria@example.com");
    let other = user("outra@example.com");

    repository.save(&first).await.unwrap();
    repository.save(&other).await.unwrap();

    let email = UserEmail::try_from("  MARIA@EXAMPLE.COM  ".to_string()).unwrap();

    let found = repository.find_by_email(&email).await.unwrap().unwrap();

    assert_eq!(found.id, first.id);
    assert_eq!(found.name, first.name);
    assert_eq!(found.email, first.email);
    assert_eq!(found.password_hash.as_str(), first.password_hash.as_str());
}

#[tokio::test]
async fn missing_email_returns_none() {
    let pool = test_database().await;
    let repository = SqliteUserRepository::new(pool);

    let email = UserEmail::try_from("missing@example.com".to_string()).unwrap();

    assert!(repository.find_by_email(&email).await.unwrap().is_none());
}

#[tokio::test]
async fn rejects_invalid_stored_fields_preserving_their_causes() {
    for field in ["id", "name", "email", "password_hash"] {
        let pool = test_database().await;
        let id = UserId::new().to_string();

        let (id, name, email, hash) = match field {
            "id" => ("invalid-id", "Maria", "maria@example.com", "hash-de-teste"),
            "name" => (id.as_str(), " ", "maria@example.com", "hash-de-teste"),
            "email" => (id.as_str(), "Maria", "invalid-email", "hash-de-teste"),
            _ => (id.as_str(), "Maria", "maria@example.com", " "),
        };

        sqlx::query("INSERT INTO users (id, name, email, password_hash) VALUES (?1, ?2, ?3, ?4)")
            .bind(id)
            .bind(name)
            .bind(email)
            .bind(hash)
            .execute(&pool)
            .await
            .unwrap();

        let repository = SqliteUserRepository::new(pool.clone());

        // O email inválido não pode ser construído como UserEmail.
        // Nesse caso, exercitamos diretamente o conversor de linhas.
        let error = if field == "email" {
            let row =
                sqlx::query_as::<_, UserRow>("SELECT id, name, email, password_hash FROM users")
                    .fetch_one(&pool)
                    .await
                    .unwrap();

            row.into_user()
                .err()
                .expect("a linha deveria ser rejeitada")
        } else {
            let email = UserEmail::try_from("maria@example.com".to_string()).unwrap();

            repository
                .find_by_email(&email)
                .await
                .err()
                .expect("a linha deveria ser rejeitada")
        };

        assert!(matches!(error, UserRepositoryError::Persistence(_)));

        let source = std::error::Error::source(&error).unwrap();

        match field {
            "id" => assert!(source.is::<uuid::Error>()),
            "name" => assert!(source.is::<UserNameError>()),
            "email" => assert!(source.is::<UserEmailError>()),
            _ => assert!(source.is::<UserPasswordHashError>()),
        }
    }
}

#[tokio::test]
async fn query_failure_is_not_reported_as_missing_user() {
    let pool = test_database().await;

    sqlx::query("DROP TABLE users")
        .execute(&pool)
        .await
        .unwrap();

    let repository = SqliteUserRepository::new(pool.clone());

    let email = UserEmail::try_from("maria@example.com".to_string()).unwrap();

    let error = repository
        .find_by_email(&email)
        .await
        .err()
        .expect("a consulta deveria falhar");

    assert!(matches!(error, UserRepositoryError::Persistence(_)));

    assert_sqlx_cause(&error);
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>finds_user_by_normalized_email_with_hash</code>, <code>missing_email_returns_none</code>, <code>rejects_invalid_stored_fields_preserving_their_causes</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/repositories/sqlite/tests/saves.rs</code>}>
              <p>Acione a escrita e confira os dados gravados. Os casos de erro devem provar que uma entrada recusada não substitui o que já existia.</p>
              <Code language="rust" path="src/features/user/infra/repositories/sqlite/tests/saves.rs" checkpoint>{`use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    infra::repositories::sqlite::{
        sqlite_user_repository::SqliteUserRepository,
        tests::support::{assert_sqlx_cause, test_database, user},
    },
};

#[tokio::test]
async fn saves_all_user_columns() {
    let pool = test_database().await;
    let repository = SqliteUserRepository::new(pool.clone());
    let user = user("  MARIA@EXAMPLE.COM  ");

    assert_eq!(
        repository.save(&user).await.unwrap(),
        SaveUserOutcome::Created
    );

    let rows = sqlx::query("SELECT id, name, email, password_hash FROM users")
        .fetch_all(&pool)
        .await
        .unwrap();

    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(sqlx::Row::get::<&str, _>(row, 0), user.id.to_string());
    assert_eq!(sqlx::Row::get::<&str, _>(row, 1), user.name.as_str());
    assert_eq!(sqlx::Row::get::<&str, _>(row, 2), "maria@example.com");
    assert_eq!(
        sqlx::Row::get::<&str, _>(row, 3),
        user.password_hash.as_str()
    );
}

#[tokio::test]
async fn duplicate_email_does_not_replace_existing_user() {
    let pool = test_database().await;
    let repository = SqliteUserRepository::new(pool);

    let first = user("maria@example.com");
    let mut duplicate = user("  MARIA@EXAMPLE.COM  ");

    duplicate.name = "Outra pessoa".to_string().try_into().unwrap();
    duplicate.password_hash = "outro-hash-de-teste".to_string().try_into().unwrap();

    assert_eq!(
        repository.save(&first).await.unwrap(),
        SaveUserOutcome::Created
    );

    assert_eq!(
        repository.save(&duplicate).await.unwrap(),
        SaveUserOutcome::EmailAlreadyExists
    );

    let saved = repository
        .find_by_email(&first.email)
        .await
        .unwrap()
        .unwrap();

    assert_eq!(saved.id, first.id);
    assert_eq!(saved.name, first.name);
    assert_eq!(saved.password_hash.as_str(), first.password_hash.as_str());
}

#[tokio::test]
async fn duplicate_id_is_a_constraint_error_not_duplicate_email() {
    let pool = test_database().await;
    let repository = SqliteUserRepository::new(pool);

    let first = user("maria@example.com");
    let mut duplicate = user("outra@example.com");
    duplicate.id = first.id;

    repository.save(&first).await.unwrap();

    let error = repository.save(&duplicate).await.unwrap_err();

    assert!(matches!(error, UserRepositoryError::ConstraintViolation(_)));

    assert_sqlx_cause(&error);

    assert!(
        repository
            .find_by_email(&duplicate.email)
            .await
            .unwrap()
            .is_none()
    );
}

#[tokio::test]
async fn save_failure_preserves_original_cause() {
    let pool = test_database().await;

    sqlx::query("DROP TABLE users")
        .execute(&pool)
        .await
        .unwrap();

    let repository = SqliteUserRepository::new(pool.clone());

    let error = repository
        .save(&user("maria@example.com"))
        .await
        .unwrap_err();

    assert!(matches!(error, UserRepositoryError::Persistence(_)));

    assert_sqlx_cause(&error);
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>saves_all_user_columns</code>, <code>duplicate_email_does_not_replace_existing_user</code>, <code>duplicate_id_is_a_constraint_error_not_duplicate_email</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="O que confirmar ao testar uma duplicata">{`grave lia@example.com → tente gravar o mesmo e-mail → leia a conta original
`}</CodeExample>
            <p>A segunda tentativa precisa ser sinalizada sem trocar os dados guardados na primeira. Por isso o teste consulta a linha depois da falha.</p>
            <Glossary terms={["memory_db", "tests", "option"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 111 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/user/infra/
└── mod.rs
src/features/user/infra/repositories/
└── mod.rs
src/features/user/infra/repositories/sqlite/
├── error.rs
├── find_user_by_email.rs
├── mod.rs
├── save_user.rs
├── sqlite_user_repository.rs
└── user_row.rs
src/features/user/infra/repositories/sqlite/tests/
├── mod.rs
├── queries.rs
├── saves.rs
└── support.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
