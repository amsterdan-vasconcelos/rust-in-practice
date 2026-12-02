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
  "Separar persistência de verificação de senha com traits",
  "Testar cadastro e login com dublês"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Crie a pasta das interfaces" },
  { id: "declare-os-modulos", title: "3. Declare os módulos do contrato" },
  { id: "separe-os-contratos-da-aplicacao", title: "4. Separe os contratos da aplicação" },
  { id: "prepare-os-modulos-dos-casos-de-uso", title: "5. Prepare a pasta e os módulos dos casos de uso" },
  { id: "implemente-cadastro-e-login", title: "6. Implemente cadastro e login" },
  { id: "verifique-as-credenciais", title: "7. Verifique as credenciais no login" },
  { id: "declare-os-modulos-de-teste", title: "8. Prepare a pasta e os módulos de teste" },
  { id: "teste-as-decisoes-sem-sqlite", title: "9. Teste as decisões sem SQLite" },
  { id: "confira-a-etapa-antes-de-continuar", title: "10. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "11. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "12. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("user-application")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Já sabemos o que é uma conta válida. Agora vamos decidir quando procurar um usuário, quando transformar a senha em hash e que resultado devolver quando as credenciais falham.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Uma decisão por trás de cada contrato</p>
            <ol class="grid gap-1">
              <li>Defina o que o cadastro e o login precisam do repositório.</li>
              <li>Use o contrato de senha para calcular e verificar hashes.</li>
              <li>Simule os resultados em memória antes de ligar os adaptadores.</li>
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
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread"] }
uuid = { version = "1.29.2", features = ["v4"] }
`}</Code>
            </Subchapter>
            <p>Acrescentamos <code>tokio</code> para executar casos de uso assíncronos nos testes. <code>macros</code> disponibiliza <code>#[tokio::test]</code>, e <code>rt-multi-thread</code> habilita o runtime multithread que o projeto usa.</p>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Na raiz do projeto, prepare a pasta do contrato. As operações da aplicação vão depender das traits que você escrever aqui.</p>
            <Code language="bash">{`mkdir -p src/features/user/app/interfaces
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>A pasta das interfaces está pronta. Declare os módulos da feature até o arquivo do contrato.</p>
            <Subchapter title={<code>src/features/user/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>app</code>, <code>domain</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>app</code>, <code>domain</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>interfaces</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/app/mod.rs">{`pub mod interfaces;
`}</Code>
              <p>Por enquanto, declare somente <code>interfaces</code>. O próximo capítulo preenche o contrato.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/interfaces/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>password_hasher</code>, <code>user_repository</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/app/interfaces/mod.rs" checkpoint>{`pub mod password_hasher;
pub mod user_repository;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>password_hasher</code>, <code>user_repository</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Cadastro e login precisam consultar contas e trabalhar com senhas. Declare primeiro as operações que esses serviços precisam para que os casos de uso possam depender das traits.</p>
            <Subchapter title={<code>src/features/user/app/interfaces/password_hasher.rs</code>}>
              <p>Separe o cálculo e a verificação de senha das decisões do cadastro e do login. O contrato precisa distinguir credencial recusada de falha técnica.</p>
              <Code language="rust" path="src/features/user/app/interfaces/password_hasher.rs" checkpoint>{`use thiserror::Error;

use crate::features::user::domain::{
    user_password::UserPassword, user_password_hash::UserPasswordHash,
};

#[derive(Debug, PartialEq, Eq)]
pub enum PasswordVerification {
    Matches,
    DoesNotMatch,
}

#[derive(Debug, Error)]
pub enum PasswordHasherError {
    #[error("não foi possível gerar o hash da senha")]
    Hash(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível verificar a senha")]
    Verify(#[source] Box<dyn std::error::Error + Send + Sync>),
}

pub trait PasswordHasher {
    async fn hash(&self, password: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError>;

    async fn verify(
        &self,
        password: &UserPassword,
        stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError>;
}
`}</Code>
              <p>Hash e verify são operações distintas. O enum PasswordVerification separa senha incorreta de falha técnica. A aplicação pode responder de forma diferente a cada resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/interfaces/user_repository.rs</code>}>
              <p>O caso de uso precisa pedir operações de persistência sem conhecer o banco. Defina as entradas, os resultados de negócio e as falhas que essa fronteira consegue representar.</p>
              <Code language="rust" path="src/features/user/app/interfaces/user_repository.rs" checkpoint>{`use crate::features::user::domain::{user::User, user_email::UserEmail};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum UserRepositoryError {
    #[error("o repositório de usuários está temporariamente ocupado")]
    Busy(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível acessar o repositório de usuários")]
    Persistence(#[source] Box<dyn std::error::Error + Send + Sync>),
}

#[derive(Debug, PartialEq, Eq)]
pub enum SaveUserOutcome {
    Created,
    EmailAlreadyExists,
}

pub trait UserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError>;
    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError>;
}
`}</Code>
              <p>O contrato devolve um User quando encontra o e-mail, None quando ele está ausente e erro quando a consulta falha. Salvar também distingue duplicata de indisponibilidade.</p>
            </Subchapter>
            <CodeExample language="text" title="O que cada contrato fornece ao login">{`find_by_email(email)     → conta encontrada ou ausência
verify(senha, hash)      → coincide, não coincide ou falha técnica
`}</CodeExample>
            <p>Ao separar os contratos, o cadastro e o login conseguem tomar decisões sem depender de como os dados são guardados ou de como o hash é calculado.</p>
            <Glossary terms={["trait", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>O contrato da aplicação já está definido. Agora crie a pasta dos casos de uso e ligue os módulos ao restante da feature.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/user/app/usecases
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/features/user/app/usecases</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>interfaces</code>, <code>usecases</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/app/mod.rs" checkpoint>{`pub mod interfaces;
pub mod usecases;
`}</Code>
              <p>Substitua <code>app/mod.rs</code> pela versão cumulativa, que mantém <code>interfaces</code> e inclui <code>usecases</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/usecases/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>sign_in</code>, <code>sign_up</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/app/usecases/mod.rs">{`pub mod sign_in;
pub mod sign_up;
`}</Code>
              <p>Declare as operações que você vai implementar no próximo capítulo.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Com o contrato pronto, implemente as operações. Cada caso de uso recebe as dependências pelas traits que você acabou de declarar.</p>
            <Subchapter title={<code>src/features/user/app/usecases/sign_up.rs</code>}>
              <p>O cadastro valida o fluxo sem depender de HTTP. Ele precisa calcular o hash e pedir ao repositório que confirme a criação da conta.</p>
              <Code language="rust" path="src/features/user/app/usecases/sign_up.rs" checkpoint>{`use thiserror::Error;

use crate::features::user::{
    app::interfaces::{
        password_hasher::{PasswordHasher, PasswordHasherError},
        user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    },
    domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password::UserPassword,
    },
};

pub struct SignUpCommand {
    pub name: UserName,
    pub email: UserEmail,
    pub password: UserPassword,
}

#[derive(Debug, Error)]
pub enum SignUpError {
    #[error("email já cadastrado")]
    EmailAlreadyExists,

    #[error(transparent)]
    PasswordHasher(#[from] PasswordHasherError),

    #[error(transparent)]
    UserRepository(#[from] UserRepositoryError),
}

pub struct SignUp<R, H> {
    repository: R,
    password_hasher: H,
}

impl<R: UserRepository, H: PasswordHasher> SignUp<R, H> {
    pub fn new(repository: R, password_hasher: H) -> Self {
        Self {
            repository,
            password_hasher,
        }
    }

    pub async fn execute(&self, command: SignUpCommand) -> Result<User, SignUpError> {
        let password_hash = self.password_hasher.hash(&command.password).await?;

        let user = User {
            id: UserId::new(),
            name: command.name,
            email: command.email,
            password_hash,
        };

        match self.repository.save(&user).await? {
            SaveUserOutcome::Created => Ok(user),
            SaveUserOutcome::EmailAlreadyExists => Err(SignUpError::EmailAlreadyExists),
        }
    }
}
`}</Code>
              <p>O cadastro cria um ID, pede um hash e passa ao repositório a entidade que será persistida. O erro de unicidade vira um resultado que a camada HTTP consegue traduzir.</p>
            </Subchapter>
            <CodeExample language="text" title="Siga a mesma entrada em dois cadastros">{`Cadastro de lia@example.com   → repositório confirma inserção
Cadastro de LIA@EXAMPLE.COM   → mesmo e-mail normalizado
Repositório detecta duplicata → caso de uso informa conflito
`}</CodeExample>
            <p>O domínio normaliza o e-mail. A garantia de unicidade vem do repositório, que devolve o resultado da tentativa de gravar.</p>
            <Glossary terms={["async", "trait", "result"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>O cadastro já monta uma conta nova. Agora siga uma conta existente desde a consulta por e-mail até a verificação da senha.</p>
            <Subchapter title={<code>src/features/user/app/usecases/sign_in.rs</code>}>
              <p>O login precisa combinar uma busca por e-mail com uma verificação de senha. A decisão é do caso de uso, enquanto os adaptadores fazem o trabalho de consulta e de hash.</p>
              <Code language="rust" path="src/features/user/app/usecases/sign_in.rs" checkpoint>{`use thiserror::Error;

use crate::features::user::{
    app::interfaces::{
        password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
        user_repository::{UserRepository, UserRepositoryError},
    },
    domain::{
        user_email::UserEmail, user_id::UserId, user_password::UserPassword,
        user_password_hash::UserPasswordHash,
    },
};

pub struct SignInCommand {
    pub email: UserEmail,
    pub password: UserPassword,
}

#[derive(Debug, Error)]
pub enum SignInError {
    #[error("email ou senha inválidos")]
    InvalidCredentials,

    #[error(transparent)]
    UserRepository(#[from] UserRepositoryError),

    #[error(transparent)]
    PasswordHasher(#[from] PasswordHasherError),
}

pub struct SignIn<R, H> {
    repository: R,
    password_hasher: H,
    fallback_hash: UserPasswordHash,
}

impl<R: UserRepository, H: PasswordHasher> SignIn<R, H> {
    pub fn new(repository: R, password_hasher: H, fallback_hash: UserPasswordHash) -> Self {
        Self {
            repository,
            password_hasher,
            fallback_hash,
        }
    }

    pub async fn execute(&self, command: SignInCommand) -> Result<UserId, SignInError> {
        let user = self.repository.find_by_email(&command.email).await?;
        // Verifique a senha também quando o email não estiver cadastrado.
        let hash = user
            .as_ref()
            .map_or(&self.fallback_hash, |user| &user.password_hash);
        let verification = self.password_hasher.verify(&command.password, hash).await?;

        match (user, verification) {
            (Some(user), PasswordVerification::Matches) => Ok(user.id),
            _ => Err(SignInError::InvalidCredentials),
        }
    }
}
`}</Code>
              <p>Em um <code>Option</code>, <code>map_or(padrão, função)</code> devolve o primeiro argumento quando encontra <code>None</code>. Quando recebe <code>Some(valor)</code>, passa o valor para a função e devolve o resultado. Nos dois casos, você recebe o resultado diretamente. Neste exemplo, ele é um número.</p>
              <CodeExample language="rust" title="Como map_or escolhe entre Some e None">{`assert_eq!(Some("Rust").map_or(0, str::len), 4);
assert_eq!(None::<&str>.map_or(0, str::len), 0);
`}</CodeExample>
              <p>No login, quando a consulta dá certo, o <code>await?</code> deixa um <code>Option&lt;User&gt;</code> em <code>user</code>. O <code>as_ref()</code> cria um <code>Option&lt;&amp;User&gt;</code>, que deixa o valor original disponível para o <code>match</code> final. Se a conta existir, a closure <code>|user| &amp;user.password_hash</code> recebe uma referência à conta e devolve uma referência ao hash. Se a conta estiver ausente, o padrão é <code>&amp;self.fallback_hash</code>. Este <code>match</code> faz a mesma escolha.</p>
              <CodeExample language="rust" title="O match equivalente que escolhe o hash">{`let hash = match user.as_ref() {
    Some(user) => &user.password_hash,
    None => &self.fallback_hash,
};
`}</CodeExample>
              <p><code>fallback_hash</code> é o hash de uma senha fictícia. Ao <a href={getLessonPage("services").lesson.href}>montar os serviços</a>, <code>UserServices::new</code> vai chamar <code>Argon2PasswordHasher::fallback_hash()</code> e passar o resultado como terceiro argumento de <code>SignIn::new</code>. O adaptador de <a href={getLessonPage("password-hashing").lesson.href}>Argon2id</a> fornece um hash já gerado com os mesmos parâmetros usados no cadastro. Nos testes desta aula, você vai fornecer um valor de apoio ao verificador em memória.</p>
              <p>Imagine uma senha errada para um e-mail cadastrado e a mesma senha para um e-mail ausente. Ambos recebem a mensagem “email ou senha inválidos”. Se a segunda tentativa pulasse o Argon2id, ela poderia responder bem mais rápido e dar uma pista de que o e-mail nunca foi cadastrado. O hash fictício permite executar a verificação nos dois casos e reduzir essa diferença de tempo.</p>
              <p>Depois da verificação, o login só devolve o ID quando há uma conta em <code>Some(user)</code> e a senha confere. Mesmo que a senha coincida com a fictícia, <code>None</code> cai em <code>InvalidCredentials</code>. Se o verificador falhar, o <code>?</code> propaga o erro técnico.</p>
            </Subchapter>
            <CodeExample language="text" title="E-mail ausente e senha incorreta">{`Conta encontrada, senha não confere → verifica o hash daquela conta
Conta ausente                         → verifica o hash de reserva
Resultado nos dois casos              → credenciais inválidas
`}</CodeExample>
            <p>O hash de reserva mantém o trabalho de verificação mesmo quando a consulta não encontra conta. A resposta pública também segue o mesmo caminho de credenciais inválidas.</p>
            <Glossary terms={["generics", "enum_match", "question_mark", "option", "as_ref", "closures", "map_or", "argon2id"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Os casos de uso já estão implementados. Ligue agora o módulo de testes e seus arquivos de apoio.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/user/app/usecases/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/features/user/app/usecases/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/usecases/mod.rs</code>}>
              <p>Registre <code>sign_in</code>, <code>sign_up</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/features/user/app/usecases/mod.rs" checkpoint>{`pub mod sign_in;
pub mod sign_up;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa. <code>#[cfg(test)]</code> inclui o módulo <code>tests</code> quando você executa <code>cargo test</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/usecases/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>sign_in</code>, <code>sign_up</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/app/usecases/tests/mod.rs" checkpoint>{`mod sign_in;
mod sign_up;
mod support;
`}</Code>
              <p>Declare os testes por operação e o módulo <code>support</code>, que fornece os dados e dublês usados pelos testes.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Prepare primeiro o repositório e o verificador em memória. Assim o teste pode provocar uma duplicata ou uma senha incorreta e observar a resposta do caso de uso.</p>
            <Subchapter title={<code>src/features/user/app/usecases/tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/features/user/app/usecases/tests/support.rs" checkpoint>{`use std::sync::{Arc, Mutex};

use crate::features::user::{
    app::{
        interfaces::{
            password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
            user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
        },
        usecases::sign_up::SignUpCommand,
    },
    domain::{
        user::User, user_email::UserEmail, user_name::UserName, user_password::UserPassword,
        user_password_hash::UserPasswordHash,
    },
};

pub const TEST_HASH: &str = "hash-falso-usado-apenas-nos-testes";

#[derive(Clone, Default)]
pub struct InMemoryUserRepository {
    pub users: Arc<Mutex<Vec<User>>>,
    pub unavailable: bool,
}

impl UserRepository for InMemoryUserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError> {
        if self.unavailable {
            return Err(UserRepositoryError::Persistence(Box::new(
                std::io::Error::other("falha simulada no repositório"),
            )));
        }

        let mut users = self.users.lock().unwrap();

        if users.iter().any(|saved| saved.email == user.email) {
            return Ok(SaveUserOutcome::EmailAlreadyExists);
        }

        users.push(user.clone());

        Ok(SaveUserOutcome::Created)
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        if self.unavailable {
            return Err(UserRepositoryError::Persistence(Box::new(
                std::io::Error::other("falha simulada no repositório"),
            )));
        }

        let users = self.users.lock().unwrap();

        Ok(users.iter().find(|user| &user.email == email).cloned())
    }
}

#[derive(Clone, Default)]
pub struct FakePasswordHasher {
    pub passwords: Arc<Mutex<Vec<String>>>,
    pub fail: bool,
}

impl PasswordHasher for FakePasswordHasher {
    async fn hash(&self, password: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError> {
        self.passwords
            .lock()
            .unwrap()
            .push(password.as_str().to_string());

        if self.fail {
            return Err(PasswordHasherError::Hash(Box::new(std::io::Error::other(
                "falha simulada no hash",
            ))));
        }

        Ok(UserPasswordHash::try_from(TEST_HASH.to_string())
            .expect("o hash falso de teste deveria ser não vazio"))
    }

    async fn verify(
        &self,
        _password: &UserPassword,
        _stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError> {
        Err(PasswordHasherError::Verify(Box::new(
            std::io::Error::other("este fake só gera hashes de teste"),
        )))
    }
}

pub fn command(email: &str, password: &str) -> SignUpCommand {
    SignUpCommand {
        name: UserName::try_from("  Maria Silva  ".to_string()).unwrap(),
        email: UserEmail::try_from(email.to_string()).unwrap(),
        password: UserPassword::try_from(password.to_string())
            .expect("a senha do comando de teste deveria ser válida"),
    }
}

pub fn assert_original_source(error: &dyn std::error::Error, message: &str) {
    let source = error.source().expect("a causa deveria ser preservada");

    let source = source
        .downcast_ref::<std::io::Error>()
        .expect("a causa deveria preservar seu tipo original");

    assert_eq!(source.to_string(), message);
}
`}</Code>
              <p>O repositório e o hasher falsos guardam as chamadas para inspeção. Armazene cada coleção atrás de Arc&lt;Mutex&lt;...&gt;&gt; para que o teste possa ler o que aconteceu depois de passar os adaptadores ao caso de uso. O hash fictício serve apenas às verificações desta aula.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/usecases/tests/sign_in.rs</code>}>
              <p>Confira o fluxo de <code>sign_in</code> a partir de entradas controladas. Compare o retorno com os registros que ficaram guardados.</p>
              <Code language="rust" path="src/features/user/app/usecases/tests/sign_in.rs" checkpoint>{`use std::sync::{Arc, Mutex};

use crate::features::user::{
    app::{
        interfaces::{
            password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
            user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
        },
        usecases::{
            sign_in::{SignIn, SignInCommand, SignInError},
            tests::support::{
                FakePasswordHasher, InMemoryUserRepository, TEST_HASH, assert_original_source,
            },
        },
    },
    domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password::UserPassword, user_password_hash::UserPasswordHash,
    },
};

const EMAIL: &str = "maria@example.com";
const PASSWORD: &str = "  senha-de-teste  ";
const FALLBACK_HASH: &str = "hash-ficticio-para-email-desconhecido";

#[derive(Clone, Default)]
struct FakePasswordVerifier {
    verified_hashes: Arc<Mutex<Vec<String>>>,
}

impl PasswordHasher for FakePasswordVerifier {
    async fn hash(&self, _: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError> {
        panic!("o login deveria chamar verify")
    }

    async fn verify(
        &self,
        password: &UserPassword,
        stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError> {
        self.verified_hashes
            .lock()
            .unwrap()
            .push(stored_hash.as_str().to_string());

        Ok(if password.as_str() == PASSWORD {
            PasswordVerification::Matches
        } else {
            PasswordVerification::DoesNotMatch
        })
    }
}

fn fallback_hash() -> UserPasswordHash {
    UserPasswordHash::try_from(FALLBACK_HASH.to_string()).unwrap()
}

fn command(email: &str, password: &str) -> SignInCommand {
    SignInCommand {
        email: UserEmail::try_from(email.to_string()).unwrap(),
        password: UserPassword::try_from(password.to_string()).unwrap(),
    }
}

async fn repository_with_user() -> (InMemoryUserRepository, UserId) {
    let repository = InMemoryUserRepository::default();
    let user = User {
        id: UserId::new(),
        name: UserName::try_from("Maria Silva".to_string()).unwrap(),
        email: UserEmail::try_from(EMAIL.to_string()).unwrap(),
        password_hash: UserPasswordHash::try_from(TEST_HASH.to_string()).unwrap(),
    };

    assert_eq!(
        repository.save(&user).await.unwrap(),
        SaveUserOutcome::Created
    );

    (repository, user.id)
}

#[tokio::test]
async fn returns_user_id_for_valid_credentials() {
    let (repository, user_id) = repository_with_user().await;
    let verifier = FakePasswordVerifier::default();
    let sign_in = SignIn::new(repository, verifier.clone(), fallback_hash());

    let id = sign_in
        .execute(command("  MARIA@EXAMPLE.COM  ", PASSWORD))
        .await
        .unwrap();

    assert_eq!(id, user_id);
    assert_eq!(*verifier.verified_hashes.lock().unwrap(), [TEST_HASH]);
}

#[tokio::test]
async fn rejects_wrong_password() {
    let (repository, _) = repository_with_user().await;
    let verifier = FakePasswordVerifier::default();
    let sign_in = SignIn::new(repository, verifier.clone(), fallback_hash());

    let error = sign_in
        .execute(command(EMAIL, "senha-de-teste"))
        .await
        .unwrap_err();

    assert!(matches!(error, SignInError::InvalidCredentials));
    assert_eq!(*verifier.verified_hashes.lock().unwrap(), [TEST_HASH]);
}

#[tokio::test]
async fn rejects_unknown_email() {
    let (repository, _) = repository_with_user().await;
    let verifier = FakePasswordVerifier::default();
    let sign_in = SignIn::new(repository, verifier.clone(), fallback_hash());

    // A senha coincide com a aceita pelo fake, mas o email não existe.
    let error = sign_in
        .execute(command("outra@example.com", PASSWORD))
        .await
        .unwrap_err();

    assert!(matches!(error, SignInError::InvalidCredentials));
    assert_eq!(*verifier.verified_hashes.lock().unwrap(), [FALLBACK_HASH]);
}

#[tokio::test]
async fn preserves_repository_failure() {
    let repository = InMemoryUserRepository {
        unavailable: true,
        ..Default::default()
    };
    let sign_in = SignIn::new(repository, FakePasswordVerifier::default(), fallback_hash());

    let error = sign_in.execute(command(EMAIL, PASSWORD)).await.unwrap_err();
    let SignInError::UserRepository(error @ UserRepositoryError::Persistence(_)) = error else {
        panic!("a falha deveria vir do repositório");
    };

    assert_original_source(&error, "falha simulada no repositório");
}

#[tokio::test]
async fn preserves_verification_failure() {
    let (repository, _) = repository_with_user().await;
    let sign_in = SignIn::new(repository, FakePasswordHasher::default(), fallback_hash());

    let error = sign_in.execute(command(EMAIL, PASSWORD)).await.unwrap_err();
    let SignInError::PasswordHasher(error @ PasswordHasherError::Verify(_)) = error else {
        panic!("a falha deveria vir do verificador");
    };

    assert_original_source(&error, "este fake só gera hashes de teste");
}
`}</Code>
              <p>Este arquivo verifica 5 cenários, entre eles <code>returns_user_id_for_valid_credentials</code>, <code>rejects_wrong_password</code>, <code>rejects_unknown_email</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/app/usecases/tests/sign_up.rs</code>}>
              <p>Confira o fluxo de <code>sign_up</code> a partir de entradas controladas. Compare o retorno com os registros que ficaram guardados.</p>
              <Code language="rust" path="src/features/user/app/usecases/tests/sign_up.rs" checkpoint>{`use crate::features::user::app::usecases::{
    sign_up::{SignUp, SignUpError},
    tests::support::{
        FakePasswordHasher, InMemoryUserRepository, TEST_HASH, assert_original_source, command,
    },
};

#[tokio::test]
async fn creates_user_saving_hash_and_preserving_password_spaces() {
    let repository = InMemoryUserRepository::default();
    let hasher = FakePasswordHasher::default();

    let usecase = SignUp::new(repository.clone(), hasher.clone());
    let password = "  senha-de-teste  ";

    let user = usecase
        .execute(command("  Maria@Example.COM  ", password))
        .await
        .expect("o cadastro deveria funcionar");

    assert_eq!(user.name.as_str(), "Maria Silva");
    assert_eq!(user.email.as_str(), "maria@example.com");
    assert_eq!(user.password_hash.as_str(), TEST_HASH);
    assert_ne!(user.password_hash.as_str(), password);

    assert_eq!(
        *hasher.passwords.lock().unwrap(),
        vec![password.to_string()]
    );

    let users = repository.users.lock().unwrap();

    assert_eq!(users.len(), 1);
    assert_eq!(users[0].id, user.id);
    assert_eq!(users[0].name, user.name);
    assert_eq!(users[0].email, user.email);
    assert_eq!(users[0].password_hash.as_str(), TEST_HASH);
}

#[tokio::test]
async fn duplicate_email_preserves_existing_user() {
    let repository = InMemoryUserRepository::default();

    let usecase = SignUp::new(repository.clone(), FakePasswordHasher::default());

    let first = usecase
        .execute(command("maria@example.com", "primeira-senha"))
        .await
        .expect("o primeiro cadastro deveria funcionar");

    let mut duplicate = command("  MARIA@EXAMPLE.COM  ", "segunda-senha");
    duplicate.name = "Outra pessoa".to_string().try_into().unwrap();

    let result = usecase.execute(duplicate).await;

    assert!(matches!(result, Err(SignUpError::EmailAlreadyExists)));

    let users = repository.users.lock().unwrap();

    assert_eq!(users.len(), 1);
    assert_eq!(users[0].id, first.id);
    assert_eq!(users[0].name, first.name);
    assert_eq!(users[0].email, first.email);
    assert_eq!(
        users[0].password_hash.as_str(),
        first.password_hash.as_str()
    );
}

#[tokio::test]
async fn hashing_failure_does_not_save_user_and_preserves_source() {
    let repository = InMemoryUserRepository::default();

    let hasher = FakePasswordHasher {
        fail: true,
        ..Default::default()
    };

    let usecase = SignUp::new(repository.clone(), hasher);

    let error = usecase
        .execute(command("maria@example.com", "senha-de-teste"))
        .await
        .err()
        .expect("o hash deveria falhar");

    let SignUpError::PasswordHasher(error) = error else {
        panic!("a falha deveria vir do componente de hash");
    };

    assert_original_source(&error, "falha simulada no hash");
    assert!(repository.users.lock().unwrap().is_empty());
}

#[tokio::test]
async fn repository_failure_is_not_reported_as_duplicate_email() {
    let repository = InMemoryUserRepository {
        unavailable: true,
        ..Default::default()
    };

    let usecase = SignUp::new(repository.clone(), FakePasswordHasher::default());

    let error = usecase
        .execute(command("maria@example.com", "senha-de-teste"))
        .await
        .err()
        .expect("a persistência deveria falhar");

    let SignUpError::UserRepository(error) = error else {
        panic!("a falha deveria vir do repositório");
    };

    assert_original_source(&error, "falha simulada no repositório");
    assert!(repository.users.lock().unwrap().is_empty());
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>creates_user_saving_hash_and_preserving_password_spaces</code>, <code>duplicate_email_preserves_existing_user</code>, <code>hashing_failure_does_not_save_user_and_preserves_source</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="O que observar no teste do login">{`Monte a conta → simule a verificação → chame execute → confira o resultado
`}</CodeExample>
            <p>O dublê controla o resultado do repositório e do verificador. Isso permite conferir as decisões do caso de uso de forma independente.</p>
            <Glossary terms={["test_double", "cfg_test", "tests", "mutex"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 24 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/features/user/
└── mod.rs
src/features/user/app/
└── mod.rs
src/features/user/app/interfaces/
├── mod.rs
├── password_hasher.rs
└── user_repository.rs
src/features/user/app/usecases/
├── mod.rs
├── sign_in.rs
└── sign_up.rs
src/features/user/app/usecases/tests/
├── mod.rs
├── sign_in.rs
├── sign_up.rs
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
