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
  "Criar os tipos de domínio de usuário",
  "Testar validação de nome, e-mail e senha"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Crie os caminhos desta etapa" },
  { id: "declare-os-modulos", title: "3. Declare os módulos" },
  { id: "de-um-id-a-conta", title: "4. Dê um ID à conta" },
  { id: "valide-os-valores-digitados", title: "5. Valide os valores digitados" },
  { id: "monte-a-entidade-com-o-hash", title: "6. Monte a entidade com o hash" },
  { id: "confira-a-etapa-antes-de-continuar", title: "7. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "8. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "9. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("user-domain")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Para cadastrar Lia, precisamos de identificação, nome, e-mail e senha. Cada campo tem uma regra diferente. Vamos impedir que valores inválidos cheguem à conta e dar tipos distintos à senha original e ao valor que será armazenado.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">O caminho até uma conta válida</p>
            <ol class="grid gap-1">
              <li>Gere um ID que possa viajar como texto.</li>
              <li>Valide nome, e-mail e senha nos seus próprios tipos.</li>
              <li>Monte a entidade com o hash da senha.</li>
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
uuid = { version = "1.29.2", features = ["v4"] }
`}</Code>
            </Subchapter>
            <ul>
              <li><code>thiserror</code> gera as implementações de <code>Display</code> e <code>Error</code> usadas pelos erros de domínio. Cada variante pode levar sua própria mensagem.</li>
              <li>Em <code>uuid</code>, a feature <code>v4</code> libera <code>Uuid::new_v4()</code>. Vamos usá-la para gerar a identidade de uma conta nova.</li>
            </ul>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Na pasta do projeto, prepare só os diretórios dos arquivos desta aula.</p>
            <Code language="bash">{`mkdir -p src/features/user/domain
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <p>O arquivo liga a raiz do binário aos módulos que o Cargo precisa carregar. Confira o que é declarado e o que roda quando o processo entra em <code>main</code>.</p>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>A declaração na raiz faz o compilador procurar os módulos novos. O programa ainda imprime a mensagem inicial enquanto montamos as camadas. É esperado que o compilador avise sobre código sem chamadores enquanto o router estiver incompleto.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>user</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/mod.rs" checkpoint>{`pub mod user;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>user</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>domain</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/mod.rs" checkpoint>{`pub mod domain;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>domain</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/domain/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>user</code>, <code>user_email</code>, <code>user_id</code>, <code>user_name</code>, <code>user_password</code>, <code>user_password_hash</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/domain/mod.rs" checkpoint>{`pub mod user;
pub mod user_email;
pub mod user_id;
pub mod user_name;
pub mod user_password;
pub mod user_password_hash;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>user</code>, <code>user_email</code>, <code>user_id</code>, <code>user_name</code>, <code>user_password</code>, <code>user_password_hash</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>O usuário pode trocar de nome, mas as listas precisam continuar ligadas à mesma conta. Comece pelo identificador e mantenha a construção dele no domínio.</p>
            <Subchapter title={<code>src/features/user/domain/user_id.rs</code>}>
              <p>Mantenha a identidade num tipo próprio. Assim o compilador pode distinguir os IDs, embora todos usem UUID por baixo.</p>
              <Code language="rust" path="src/features/user/domain/user_id.rs" checkpoint>{`use std::{fmt, str::FromStr};

use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct UserId(Uuid);

impl UserId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl FromStr for UserId {
    type Err = uuid::Error;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        Uuid::parse_str(value).map(Self)
    }
}

impl fmt::Display for UserId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(formatter)
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_id::*;

    #[test]
    fn parses_and_formats_a_uuid_without_changing_its_identity() {
        let value = "550e8400-e29b-41d4-a716-446655440000";
        let id: UserId = value.parse().expect("o UUID de teste deveria ser válido");

        assert_eq!(id.to_string(), value);

        assert_eq!(
            id.to_string()
                .parse::<UserId>()
                .expect("o ID formatado deveria poder ser interpretado novamente"),
            id
        );
    }

    #[test]
    fn rejects_invalid_uuid() {
        assert!("invalid-id".parse::<UserId>().is_err());
    }
}
`}</Code>
              <p>UserId é um newtype, um tipo com um único campo privado que dá significado próprio ao UUID. Ele gera valores novos com UUID v4 e aceita leitura do texto via FromStr. Assim, texto.parse::&lt;UserId&gt;() devolve um Result. Clone e Copy permitem reutilizar o ID por valor, e PartialEq e Eq permitem comparar duas identidades. Os testes no fim do arquivo verificam a conversão de um UUID válido e a rejeição de um texto inválido.</p>
            </Subchapter>
            <CodeExample language="rust" title="Ida e volta entre texto e UserId">{`let original = UserId::new();
let text = original.to_string();
let restored = text.parse::<UserId>().unwrap();
assert_eq!(restored, original);
`}</CodeExample>
            <p>O <code>UUID</code> identifica a mesma conta depois da conversão. Isso permite guardar o ID como texto e recuperar o tipo sem gerar outra identidade.</p>
            <Glossary terms={["newtype", "uuid", "fallible_conversion", "cfg_test", "tests"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Agora faça cada tipo aceitar só valores que respeitam suas regras. A normalização do e-mail permite procurar a mesma conta quando chegam letras maiúsculas ou espaços nas pontas.</p>
            <Subchapter title={<code>src/features/user/domain/user_name.rs</code>}>
              <p>Receba o nome como um valor já validado nas próximas camadas. O construtor é o lugar em que aplicamos a limpeza e conferimos os limites.</p>
              <Code language="rust" path="src/features/user/domain/user_name.rs" checkpoint>{`use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserName(String);

#[derive(Debug, Error)]
pub enum UserNameError {
    #[error("o nome do usuário não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", UserName::MAX_LENGTH)]
    TooLong,
}

impl UserName {
    pub const MAX_LENGTH: usize = 100;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for UserName {
    type Error = UserNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(UserNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(UserNameError::TooLong);
        }

        let name = if trimmed.len() == value.len() {
            value
        } else {
            trimmed.to_owned()
        };

        Ok(Self(name))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_name::*;

    #[test]
    fn trims_name_and_preserves_internal_spaces() {
        let name =
            UserName::try_from("  Maria  Silva  ".to_string()).expect("o nome deveria ser válido");

        assert_eq!(name.as_str(), "Maria  Silva");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_names() {
        for value in ["", " ", "\\t\\n"] {
            assert!(matches!(
                UserName::try_from(value.to_string()),
                Err(UserNameError::Empty)
            ));
        }
    }

    #[test]
    fn enforces_unicode_length_after_trimming() {
        let text = "á".repeat(UserName::MAX_LENGTH);

        let name = UserName::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");

        assert_eq!(name.as_str(), text);

        assert!(matches!(
            UserName::try_from(format!("{text}á")),
            Err(UserNameError::TooLong)
        ));
    }
}
`}</Code>
              <p>TryFrom recebe a String, tira espaços das pontas e valida o tamanho. Guardar o campo privado faz com que as próximas camadas recebam um nome que passou por essa regra.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/domain/user_email.rs</code>}>
              <p>Consultas e cadastros precisam trabalhar com o mesmo formato de e-mail. Coloque a validação e a normalização no tipo que representa esse valor.</p>
              <Code language="rust" path="src/features/user/domain/user_email.rs" checkpoint>{`use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserEmail(String);

#[derive(Debug, Error)]
pub enum UserEmailError {
    #[error("o email não pode ser vazio")]
    Empty,

    #[error("o email não pode exceder {} caracteres", UserEmail::MAX_LENGTH)]
    TooLong,

    #[error(
        "o email deve conter uma parte antes e outra depois de @, sem espaços e apenas com caracteres ASCII"
    )]
    InvalidFormat,
}

impl UserEmail {
    pub const MAX_LENGTH: usize = 254;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for UserEmail {
    type Error = UserEmailError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let value = value.trim();

        if value.is_empty() {
            return Err(UserEmailError::Empty);
        }

        if value.chars().count() > Self::MAX_LENGTH {
            return Err(UserEmailError::TooLong);
        }

        if !value.is_ascii() || value.chars().any(char::is_whitespace) {
            return Err(UserEmailError::InvalidFormat);
        }

        let (local, domain) = value.split_once('@').ok_or(UserEmailError::InvalidFormat)?;

        if local.is_empty() || domain.is_empty() || domain.contains('@') {
            return Err(UserEmailError::InvalidFormat);
        }

        Ok(Self(value.to_ascii_lowercase()))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_email::*;

    #[test]
    fn trims_and_normalizes_email_to_lowercase() {
        let email = UserEmail::try_from("  Maria@Example.COM  ".to_string())
            .expect("o email deveria ser válido");

        assert_eq!(email.as_str(), "maria@example.com");
        assert_eq!(email.into_inner(), "maria@example.com");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_emails() {
        for value in ["", " ", "\\t\\n"] {
            assert!(matches!(
                UserEmail::try_from(value.to_string()),
                Err(UserEmailError::Empty)
            ));
        }
    }

    #[test]
    fn rejects_invalid_email_format() {
        for value in [
            "maria",
            "@example.com",
            "maria@",
            "maria@@example.com",
            "ma ria@example.com",
            "maria@exam ple.com",
            "maría@example.com",
        ] {
            assert!(
                matches!(
                    UserEmail::try_from(value.to_string()),
                    Err(UserEmailError::InvalidFormat)
                ),
                "email aceito indevidamente: {value}"
            );
        }
    }

    #[test]
    fn enforces_length_after_trimming() {
        let text = format!("{}@example.com", "a".repeat(UserEmail::MAX_LENGTH - 12));

        let email =
            UserEmail::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");

        assert_eq!(email.as_str().len(), UserEmail::MAX_LENGTH);

        assert!(matches!(
            UserEmail::try_from(format!("a{text}")),
            Err(UserEmailError::TooLong)
        ));
    }
}
`}</Code>
              <p>Depois de trim, o tipo verifica tamanho, caracteres ASCII e o separador @. Só então converte para minúsculas. Assim, LIA@example.test e lia@example.test procuram a mesma conta.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/domain/user_password.rs</code>}>
              <p>O cadastro e o login precisam receber uma senha que passou pelas regras do domínio. Guarde o texto num tipo que controle como ele é exposto.</p>
              <Code language="rust" path="src/features/user/domain/user_password.rs" checkpoint>{`use thiserror::Error;

// A senha original não implementa Debug nem Display para evitar exposição acidental.
#[derive(Clone)]
pub struct UserPassword(String);

#[derive(Debug, Error)]
pub enum UserPasswordError {
    #[error("a senha deve ter pelo menos {} caracteres", UserPassword::MIN_LENGTH)]
    TooShort,

    #[error("a senha não pode exceder {} caracteres", UserPassword::MAX_LENGTH)]
    TooLong,
}

impl UserPassword {
    pub const MIN_LENGTH: usize = 8;
    pub const MAX_LENGTH: usize = 128;

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl TryFrom<String> for UserPassword {
    type Error = UserPasswordError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let length = value.chars().count();

        if length < Self::MIN_LENGTH {
            return Err(UserPasswordError::TooShort);
        }

        if length > Self::MAX_LENGTH {
            return Err(UserPasswordError::TooLong);
        }

        Ok(Self(value))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_password::*;

    #[test]
    fn accepts_boundaries_counting_unicode_characters() {
        for length in [UserPassword::MIN_LENGTH, UserPassword::MAX_LENGTH] {
            assert!(UserPassword::try_from("á".repeat(length)).is_ok());
        }
    }

    #[test]
    fn rejects_passwords_below_minimum() {
        for value in [String::new(), "á".repeat(UserPassword::MIN_LENGTH - 1)] {
            assert!(matches!(
                UserPassword::try_from(value),
                Err(UserPasswordError::TooShort)
            ));
        }
    }

    #[test]
    fn rejects_passwords_above_maximum() {
        assert!(matches!(
            UserPassword::try_from("á".repeat(UserPassword::MAX_LENGTH + 1)),
            Err(UserPasswordError::TooLong)
        ));
    }

    #[test]
    fn preserves_spaces_and_unicode_without_normalizing() {
        let value = "  Senha á🦀\\n  ";
        let password =
            UserPassword::try_from(value.to_string()).expect("a senha deveria ser válida");

        assert_eq!(password.as_str(), value);
    }
}
`}</Code>
              <p>Conte caracteres, preserve a entrada e evite formatá-la com Debug. O verificador precisa receber os mesmos bytes digitados no cadastro, inclusive espaços. Clone permite duplicar o valor quando o teste usa a mesma senha em duas operações. A ausência de Debug e Display evita imprimir o conteúdo por formatação comum.</p>
            </Subchapter>
            <CodeExample language="text" title="Do formulário aos tipos do domínio">{`"  Lia  "              → nome validado: "Lia"
"  LIA@EXAMPLE.COM  "  → e-mail normalizado: "lia@example.com"
"   "                  → nome inválido
`}</CodeExample>
            <p>Cada tipo valida seu próprio campo. Uma vez criado, o caso de uso pode receber esse valor e trabalhar com as garantias do construtor.</p>
            <Glossary terms={["thiserror", "strings", "domain_validation", "tests"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>A senha digitada serve ao cadastro e ao login. O usuário persistido carrega o hash, por isso a entidade precisa de outro tipo para esse campo.</p>
            <Subchapter title={<code>src/features/user/domain/user_password_hash.rs</code>}>
              <p>A conta precisa guardar o resultado do cálculo da senha. Dê a esse resultado um tipo separado do texto digitado.</p>
              <Code language="rust" path="src/features/user/domain/user_password_hash.rs" checkpoint>{`use thiserror::Error;

/// Representa um hash produzido pelo adaptador ou lido da persistência.
/// O domínio não escolhe algoritmo nem valida seu formato criptográfico.
#[derive(Clone, PartialEq, Eq)]
pub struct UserPasswordHash(String);

#[derive(Debug, Error)]
pub enum UserPasswordHashError {
    #[error("o hash da senha não pode ser vazio")]
    Empty,
}

impl UserPasswordHash {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl TryFrom<String> for UserPasswordHash {
    type Error = UserPasswordHashError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        if value.trim().is_empty() {
            return Err(UserPasswordHashError::Empty);
        }

        Ok(Self(value))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_password_hash::*;

    #[test]
    fn preserves_encoded_value_without_generating_a_hash() {
        let encoded = "hash-opaco-de-teste";
        let hash = UserPasswordHash::try_from(encoded.to_string())
            .expect("o valor não vazio deveria ser aceito");

        assert_eq!(hash.as_str(), encoded);
    }

    #[test]
    fn rejects_empty_and_whitespace_only_values() {
        for value in ["", " ", "\\t\\n"] {
            assert!(matches!(
                UserPasswordHash::try_from(value.to_string()),
                Err(UserPasswordHashError::Empty)
            ));
        }
    }
}
`}</Code>
              <p>Este tipo protege a fronteira com a senha original. Sua validação local rejeita texto vazio, enquanto o adaptador Argon2 valida a estrutura do hash ao lê-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/domain/user.rs</code>}>
              <p>Reúna os valores validados que formam a conta. Essa estrutura vai circular entre o caso de uso e o repositório.</p>
              <Code language="rust" path="src/features/user/domain/user.rs" checkpoint>{`use crate::features::user::domain::{
    user_email::UserEmail, user_id::UserId, user_name::UserName,
    user_password_hash::UserPasswordHash,
};

#[derive(Clone)]
pub struct User {
    pub id: UserId,
    pub name: UserName,
    pub email: UserEmail,
    pub password_hash: UserPasswordHash,
}
`}</Code>
              <p>Os campos descrevem os dados persistidos da conta. password_hash aponta para o tipo do valor calculado, então a senha digitada não cabe nesse campo.</p>
            </Subchapter>
            <CodeExample language="text" title="Duas representações da senha">{`Entrada do cadastro       → UserPassword
Resultado do cálculo hash → UserPasswordHash
Conta armazenada          → User { id, name, email, password_hash }
`}</CodeExample>
            <p>A entidade guarda o resultado do cálculo. O valor digitado existe durante o cadastro ou a verificação do login.</p>
            <Glossary terms={["ownership", "newtype"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 15 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/
└── main.rs
src/features/
└── mod.rs
src/features/user/
└── mod.rs
src/features/user/domain/
├── mod.rs
├── user.rs
├── user_email.rs
├── user_id.rs
├── user_name.rs
├── user_password.rs
└── user_password_hash.rs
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
