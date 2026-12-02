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
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Da senha digitada à verificação</p>
            <ol class="grid gap-1">
              <li>Gere um salt para cada hash.</li>
              <li>Mova o cálculo pesado para spawn_blocking.</li>
              <li>Distinga senha incorreta de hash armazenado inválido.</li>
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
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread"] }
uuid = { version = "1.29.2", features = ["v4"] }
`}</Code>
            </Subchapter>
            <p><code>argon2</code> calcula e verifica o hash da senha. A feature <code>std</code> integra os erros da biblioteca ao contrato <code>std::error::Error</code>, permitindo guardar a causa quando o adaptador falha.</p>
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
              <p>Registre neste ponto da árvore os módulos <code>app</code>, <code>domain</code>, <code>infra</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>app</code>, <code>domain</code>, <code>infra</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>argon2_password_hasher</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/mod.rs" checkpoint>{`pub mod argon2_password_hasher;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>argon2_password_hasher</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>hasher</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/argon2_password_hasher/mod.rs">{`pub mod hasher;
`}</Code>
              <p>Declare <code>hasher</code> para começar o adaptador Argon2id.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>O cadastro e o login continuam usando a mesma trait. Vamos preencher o adaptador com Argon2id e deslocar o cálculo pesado para fora da tarefa assíncrona.</p>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/hasher.rs</code>}>
              <p>O contrato de senhas já está pronto. Implemente-o com Argon2id e separe o trabalho de CPU das tarefas assíncronas que atendem a API.</p>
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
            </Subchapter>
            <Subchapter title="Separe o contrato da biblioteca">
              <p>Siga a senha de uma conta em dois momentos. No cadastro, <code>hash</code> recebe a senha digitada e devolve o valor que vamos guardar no banco. No login, <code>verify</code> recebe a senha da tentativa e o valor guardado. A nossa trait <code>PasswordHasher</code> define essas duas operações. O <code>Argon2PasswordHasher</code> é um tipo sem campos que implementa o contrato usando a biblioteca Argon2.</p>
              <p>Nos imports, a biblioteca também tem uma trait chamada <code>PasswordHasher</code>. O <code>as _</code> traz os métodos dessa trait para o escopo e deixa o nome <code>PasswordHasher</code> disponível para o contrato da aplicação. Por isso <code>impl PasswordHasher for Argon2PasswordHasher</code> implementa a nossa trait, enquanto <code>.hash_password()</code> chama um método da biblioteca. <code>PasswordVerifier as _</code> faz o mesmo para <code>.verify_password()</code>.</p>
            </Subchapter>
            <Subchapter title="Entregue o cálculo ao Tokio">
              <p>Imagine duas pessoas usando a API ao mesmo tempo. Se o cálculo rodasse diretamente na thread que executa as tarefas assíncronas, ele poderia ocupar essa thread até terminar e atrasar outras requisições. O Argon2id faz trabalho de CPU e usa memória durante o cálculo. <code>spawn_blocking</code> entrega esse trabalho ao pool de threads do Tokio reservado para operações bloqueantes. Enquanto o resultado estiver pendente, <code>.await</code> permite que o runtime continue executando outras tarefas.</p>
              <p>O método recebe <code>&amp;UserPassword</code>, um empréstimo. A closure passada ao Tokio precisa poder continuar por conta própria. <code>let password = password.clone()</code> cria uma cópia com posse própria, e <code>move ||</code> transfere essa cópia para dentro da closure. Na verificação, fazemos o mesmo com <code>stored_hash</code>. O cálculo recebe os bytes do texto com <code>as_str().as_bytes()</code>, preservando os espaços e os caracteres Unicode da senha digitada.</p>
            </Subchapter>
            <Subchapter title="Gere o salt e monte o texto PHC">
              <p>Imagine que duas pessoas escolham a mesma senha. Se a única entrada do cálculo fosse a senha, o resultado seria igual para as duas. O <strong>salt</strong> é um valor aleatório que entra no cálculo junto da senha. O código reserva 16 bytes com <code>[0_u8; 16]</code> e pede a <code>OsRng</code> que os preencha com aleatoriedade do sistema operacional. <code>SaltString::encode_b64</code> codifica os bytes em Base64 para que eles possam fazer parte do texto armazenado. O salt fica guardado junto do resultado para ser reutilizado na verificação.</p>
              <p><code>Argon2::default().hash_password(...)</code> produz um <code>PasswordHash</code>. Ao chamar <code>to_string()</code>, obtemos o texto no formato <strong>PHC</strong>. Pense nele como os dados que permitem repetir o cálculo com outra senha digitada. Veja como o texto é organizado.</p>
              <CodeExample language="text" title="Como ler o texto PHC">{`$argon2id$v=19$m=19456,t=2,p=1$<salt em Base64>$<resultado em Base64>
`}</CodeExample>
              <p>Os campos separados por <code>$</code> registram o algoritmo, sua versão, os parâmetros, o salt e o resultado. Nesta versão da biblioteca, <code>m=19456</code> indica 19 MiB de memória, <code>t=2</code> indica duas passagens e <code>p=1</code> é o grau de paralelismo do cálculo. O adaptador envolve o texto em <code>UserPasswordHash</code> e devolve esse valor ao cadastro.</p>
            </Subchapter>
            <Subchapter title="Verifique a senha com os dados gravados">
              <p>No login, <code>PasswordHash::new</code> interpreta o texto PHC recuperado do banco. O adaptador exige que o valor tenha salt e resultado. Ao chamar <code>verify_password</code>, a biblioteca recalcula com os bytes da tentativa e os dados lidos do PHC, incluindo os parâmetros gravados. Ela compara esse cálculo com o resultado armazenado. <a href="https://docs.rs/argon2/0.5.3/argon2/#password-hashing">Documentação do Argon2 sobre verificação de senhas</a>.</p>
              <ul>
                <li><code>Ok(())</code> indica que a senha conferiu. O adaptador devolve <code>Ok(PasswordVerification::Matches)</code>.</li>
                <li><code>PhcError::Password</code> indica que os resultados diferem. Uma senha errada é um resultado esperado do login, então o adaptador devolve <code>Ok(PasswordVerification::DoesNotMatch)</code>.</li>
                <li>Um texto PHC ilegível, um campo essencial ausente ou uma falha do algoritmo produz <code>Err(PasswordHasherError::Verify(...))</code>. O caso de uso recebe a falha técnica com a causa preservada.</li>
              </ul>
            </Subchapter>
            <Subchapter title="Acompanhe os dois níveis de erro">
              <p>Há dois resultados para observar. Dentro da closure, cada operação pode falhar. <code>map_err</code> transforma o erro no tipo do nosso contrato e <code>Box::new(error)</code> preserva a causa original. O <code>?</code> encerra a closure caso aquela etapa falhe. O resultado interno é o hash, a classificação da senha ou um erro do adaptador.</p>
              <p>Fora da closure, o <code>.await</code> do Tokio devolve outro <code>Result</code>. Ele informa se a tarefa terminou ou falhou, por exemplo, por um panic. O último <code>map_err(...)?</code> converte esse erro da tarefa e retira a camada externa de <code>Result</code> quando ela termina. O método devolve o <code>Result</code> que veio da closure.</p>
            </Subchapter>
            <Subchapter title="Relembre o hash fictício usado no login">
              <p><code>fallback_hash()</code> devolve um texto PHC já calculado para uma senha fictícia com os mesmos parâmetros usados no cadastro. Quando o e-mail estiver ausente, o login usa esse valor para fazer um trabalho de verificação parecido com o de uma conta real. Isso reduz a diferença de tempo entre e-mail inexistente e senha errada. A autenticação ainda exige que o repositório encontre uma conta. <a href={getLessonPage("user-application").lesson.href + "#verifique-as-credenciais"}>Veja a escolha com map_or no caso de uso de login</a>.</p>
            </Subchapter>
            <CodeExample language="text" title="Três caminhos em verify">{`Senha correta + PHC válido    → Matches
Senha incorreta + PHC válido  → DoesNotMatch
PHC sem salt ou hash          → erro técnico de verificação
`}</CodeExample>
            <p>O segundo resultado é uma decisão normal de autenticação. O terceiro aponta para dados armazenados que o adaptador não consegue verificar.</p>
            <Glossary terms={["argon2id", "trait", "async", "spawn_blocking", "clone", "closures", "ownership", "map_err", "question_mark", "result"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>A parte mais importante é acompanhar o ciclo completo. Gere um hash, verifique a senha original e confira como o adaptador reage quando o valor persistido está inválido.</p>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/mod.rs</code>}>
              <p>Registre <code>hasher</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/features/user/infra/argon2_password_hasher/mod.rs" checkpoint>{`pub mod hasher;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo pela versão que inclui <code>tests</code> quando você executa <code>cargo test</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/argon2_password_hasher/tests.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/features/user/infra/argon2_password_hasher/tests.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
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
            <CodeExample language="text" title="O que muda entre dois hashes da mesma senha">{`hash(senha) com salt A → PHC A
hash(senha) com salt B → PHC B
verify(senha, PHC A)   → Matches
verify(senha, PHC B)   → Matches
`}</CodeExample>
            <p>O salt aleatório faz com que o texto salvo possa variar. Cada PHC carrega o salt necessário para conferir a mesma senha mais tarde.</p>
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
