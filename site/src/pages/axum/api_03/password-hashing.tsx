import { Glossary } from "~/components/glossary/Glossary"
import { Code } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Gerar e verificar hashes Argon2id",
  "Controlar trabalho bloqueante fora das tarefas assíncronas"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Crie os caminhos desta etapa" },
  { id: "declare-os-modulos", title: "3. Declare os módulos" },
  { id: "ligue-o-contrato-ao-algoritmo", title: "4. Ligue o contrato ao algoritmo" },
  { id: "confira-hash-erro-e-verificacao", title: "5. Confira hash, erro e verificação" },
  { id: "confira-a-etapa-antes-de-continuar", title: "6. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "7. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "8. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("password-hashing")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>O cadastro já sabe pedir um hash. Falta ligar esse pedido a um adaptador que use uma função de hash de senha e que possa verificar o resultado no login.</p>
          <Chapter {...chapters[0]}>
            <p>Na pasta authentication-and-configuration, substitua Cargo.toml pela versão abaixo. O Cargo resolve, baixa se necessário e compila as crates quando você roda cargo test ou cargo run.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
argon2 = { version = "0.5.3", features = ["std"] }
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread"] }
uuid = { version = "1.29.2", features = ["v4"] }
`}</Code>
              <p>Este é o manifesto cumulativo. Os recursos habilitados nesta aula estão descritos a seguir.</p>
            </Subchapter>
            <p>A feature std integra os erros de password-hash ao tipo Error usado no contrato. O adaptador usa Argon2id para derivar o hash e verificar uma entrada.</p>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Na pasta do projeto, prepare só os diretórios dos arquivos desta aula.</p>
            <Code language="bash">{`mkdir -p src/features/user/infra/argon2_password_hasher
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/user/mod.rs</code>}>
              <Code language="rust" path="src/features/user/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>app</code>, <code>domain</code>, <code>infra</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/user/infra/mod.rs" checkpoint>{`pub mod argon2_password_hasher;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>argon2_password_hasher</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/mod.rs</code>}>
              <Code language="rust" path="src/features/user/infra/argon2_password_hasher/mod.rs" checkpoint>{`pub mod hasher;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>hasher</code>, <code>tests</code>. Os módulos públicos ficam acessíveis pelo módulo pai. Compile os módulos marcados com #[cfg(test)] com cargo test.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>O cadastro e o login continuam usando a mesma trait. Vamos preencher o adaptador com Argon2id e deslocar o cálculo pesado para fora da tarefa assíncrona.</p>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/hasher.rs</code>}>
              <Code language="rust" path="src/features/user/infra/argon2_password_hasher/hasher.rs" checkpoint>{`use argon2::{
    Argon2,
    password_hash::{
        Error as PhcError, PasswordHash, PasswordHasher as _, PasswordVerifier as _, SaltString,
        rand_core::{OsRng, RngCore},
    },
};

use crate::features::user::{
    app::interfaces::password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
    domain::{user_password::UserPassword, user_password_hash::UserPasswordHash},
};

pub struct Argon2PasswordHasher;

impl Argon2PasswordHasher {
    pub fn fallback_hash() -> UserPasswordHash {
        // Hash de uma senha fictícia, gerado com os mesmos parâmetros usados no cadastro.
        let encoded = "$argon2id$v=19$m=19456,t=2,p=1$cbivqbcaJ3ZESyCCt1ouLQ$ugVquW805+9REQvSLn9JQp7YViTgyAHA6JpRl9Yn8eE";
        UserPasswordHash::try_from(encoded.to_string())
            .expect("o hash fictício deveria ser não vazio")
    }
}

impl PasswordHasher for Argon2PasswordHasher {
    async fn hash(&self, password: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError> {
        let password = password.clone();

        tokio::task::spawn_blocking(move || {
            let mut salt_bytes = [0_u8; 16];

            OsRng
                .try_fill_bytes(&mut salt_bytes)
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?;

            let salt = SaltString::encode_b64(&salt_bytes)
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?;

            let hash = Argon2::default()
                .hash_password(password.as_str().as_bytes(), &salt)
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?;

            UserPasswordHash::try_from(hash.to_string())
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))
        })
        .await
        .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?
    }

    async fn verify(
        &self,
        password: &UserPassword,
        stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError> {
        let password = password.clone();
        let stored_hash = stored_hash.clone();

        tokio::task::spawn_blocking(move || {
            let hash = PasswordHash::new(stored_hash.as_str())
                .map_err(|error| PasswordHasherError::Verify(Box::new(error)))?;

            if hash.salt.is_none() || hash.hash.is_none() {
                return Err(PasswordHasherError::Verify(Box::new(
                    PhcError::PhcStringField,
                )));
            }

            match Argon2::default().verify_password(password.as_str().as_bytes(), &hash) {
                Ok(()) => Ok(PasswordVerification::Matches),
                Err(PhcError::Password) => Ok(PasswordVerification::DoesNotMatch),
                Err(error) => Err(PasswordHasherError::Verify(Box::new(error))),
            }
        })
        .await
        .map_err(|error| PasswordHasherError::Verify(Box::new(error)))?
    }
}
`}</Code>
              <p>Os 16 bytes aleatórios viram o salt. Argon2::default calcula o hash Argon2id, cujo texto PHC inclui parâmetros e salt. O trabalho fica em spawn_blocking e o await aguarda o resultado. No caminho de verificação, senha incorreta vira DoesNotMatch. Um PHC inválido gera erro técnico.</p>
            </Subchapter>
            <Glossary terms={["argon2id", "async", "tokio", "result", "arc"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>A parte mais importante é acompanhar o ciclo completo. Gere um hash, verifique a senha original e confira como o adaptador reage quando o valor persistido está inválido.</p>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/tests.rs</code>}>
              <Code language="rust" path="src/features/user/infra/argon2_password_hasher/tests.rs" checkpoint>{`use argon2::password_hash::{Error as PhcError, PasswordHash};

use crate::features::user::{
    app::interfaces::password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
    domain::{user_password::UserPassword, user_password_hash::UserPasswordHash},
    infra::argon2_password_hasher::hasher::Argon2PasswordHasher,
};

#[tokio::test]
async fn generates_argon2id_hash_and_verifies_original_password() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("  senha á🦀  ".to_string()).unwrap();

    let hash = hasher.hash(&password).await.unwrap();

    assert!(hash.as_str().starts_with("$argon2id$"));
    assert_eq!(
        hasher.verify(&password, &hash).await.unwrap(),
        PasswordVerification::Matches
    );
}

#[tokio::test]
async fn fallback_hash_uses_same_argon2_parameters_and_is_verifiable() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("senha-ficticia-de-verificacao".to_string()).unwrap();
    let stored = hasher.hash(&password).await.unwrap();
    let fallback = Argon2PasswordHasher::fallback_hash();

    let stored_phc = PasswordHash::new(stored.as_str()).unwrap();
    let fallback_phc = PasswordHash::new(fallback.as_str()).unwrap();

    assert_eq!(fallback_phc.algorithm, stored_phc.algorithm);
    assert_eq!(fallback_phc.version, stored_phc.version);
    assert_eq!(fallback_phc.params, stored_phc.params);
    assert_eq!(
        fallback_phc.hash.unwrap().len(),
        stored_phc.hash.unwrap().len()
    );
    assert_eq!(
        hasher.verify(&password, &fallback).await.unwrap(),
        PasswordVerification::Matches,
    );
}

#[tokio::test]
async fn reports_mismatch_for_different_password() {
    let hasher = Argon2PasswordHasher;
    let original = UserPassword::try_from("  minha-senha  ".to_string()).unwrap();
    let wrong = UserPassword::try_from("minha-senha".to_string()).unwrap();
    let hash = hasher.hash(&original).await.unwrap();

    assert_eq!(
        hasher.verify(&wrong, &hash).await.unwrap(),
        PasswordVerification::DoesNotMatch
    );
}

#[tokio::test]
async fn generates_a_fresh_salt_each_time() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("minha-senha".to_string()).unwrap();

    let first = hasher.hash(&password).await.unwrap();
    let second = hasher.hash(&password).await.unwrap();
    let first = PasswordHash::new(first.as_str()).unwrap();
    let second = PasswordHash::new(second.as_str()).unwrap();

    assert_ne!(first.salt.unwrap(), second.salt.unwrap());
}

#[tokio::test]
async fn reports_invalid_stored_hash_as_verification_error() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("minha-senha".to_string()).unwrap();

    for value in ["texto-inválido", "$argon2id$v=19$m=19456,t=2,p=1"] {
        let hash = UserPasswordHash::try_from(value.to_string()).unwrap();
        let error = hasher.verify(&password, &hash).await.unwrap_err();

        assert!(matches!(error, PasswordHasherError::Verify(_)));
        assert!(std::error::Error::source(&error).unwrap().is::<PhcError>());
    }
}
`}</Code>
              <p>Este arquivo verifica 5 cenários, entre eles <code>generates_argon2id_hash_and_verifies_original_password</code>, <code>fallback_hash_uses_same_argon2_parameters_and_is_verifiable</code>, <code>reports_mismatch_for_different_password</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["argon2id", "tests"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 29 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/features/user/
└── mod.rs
src/features/user/infra/
└── mod.rs
src/features/user/infra/argon2_password_hasher/
├── hasher.rs
├── mod.rs
└── tests.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
