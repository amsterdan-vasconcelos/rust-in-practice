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
  "Representar uma tarefa com identificador, nome e descrição opcional",
  "Validar o nome e a descrição antes de criar a tarefa",
  "Rodar e entender os primeiros testes do projeto",
]

const chapters = {
  crieAPastaEDeclareOsModulos: { id: "1-crie-a-pasta-e-declare-os-modulos", title: "1. Crie a pasta e declare os módulos" },
  escrevaAEstruturaDaTarefa: { id: "2-escreva-a-estrutura-da-tarefa", title: "2. Escreva a estrutura da tarefa" },
  acrescenteAValidacaoDoNome: { id: "3-acrescente-a-validacao-do-nome", title: "3. Acrescente a validação do nome" },
  acrescenteAValidacaoDaDescricao: { id: "4-acrescente-a-validacao-da-descricao", title: "4. Acrescente a validação da descrição" },
  useAsValidacoesAoCriarATarefa: { id: "5-use-as-validacoes-ao-criar-a-tarefa", title: "5. Use as validações ao criar a tarefa" },
  escrevaOsTestesDoDominio: { id: "6-acrescente-e-rode-os-primeiros-testes", title: "6. Escreva os testes do domínio" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "7. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "7-confira-sua-arvore-de-arquivos", title: "8. Confira sua árvore de arquivos" },
  review: { id: "confira-sua-compreensao", title: "9. Confira sua compreensão" },
}

export default function DomainLesson() {
  const { lesson, total, pagination } = getLessonPage("01-domain")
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
          <Chapter {...chapters.crieAPastaEDeclareOsModulos}>
            <p>Dentro de <code>tasks-api</code>, rode o comando abaixo.</p>
            <Code language="bash">{`mkdir -p src/features/task/domain
`}</Code>
            <p>A opção <code>-p</code> cria também as pastas intermediárias que estiverem faltando. A seguir, salve as declarações dos módulos de cima para baixo, começando pelo <code>main.rs</code>. Com esse caminho ligado, o Rust Analyzer consegue analisar o <code>task.rs</code> enquanto você escreve, oferecendo sugestões e informações de tipo no editor.</p>
            <Subchapter id="src-main-rs" title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>A linha nova é <code>mod features;</code>. Ela diz ao Rust que o próximo arquivo da árvore é <code>src/features/mod.rs</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-mod-rs" title={<code>src/features/mod.rs</code>}>
              <Code language="rust" path="src/features/mod.rs" checkpoint>{`pub mod task;
`}</Code>
              <p><code>pub mod task;</code> aponta para a funcionalidade inteira, que começa em <code>task/mod.rs</code>. O caminho muda porque este arquivo está em <code>features</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-mod-rs" title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod domain;
`}</Code>
              <p>Este <code>mod.rs</code> declara o módulo <code>domain</code>. O Rust encontra seu conteúdo em <code>domain/mod.rs</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-domain-mod-rs" title={<code>src/features/task/domain/mod.rs</code>}>
              <Code language="rust" path="src/features/task/domain/mod.rs" checkpoint>{`pub mod task;
`}</Code>
              <p>Aqui, <code>mod task;</code> declara o módulo que vamos escrever em <code>task.rs</code>, ao lado desse arquivo. O <code>pub</code> deixa outros módulos acessarem <code>task</code> pelo caminho do domínio.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.escrevaAEstruturaDaTarefa}>
            <p>Crie o arquivo abaixo. A cada etapa, o novo bloco de <code>task.rs</code> já inclui o código anterior. Substitua o conteúdo inteiro do arquivo pela nova versão.</p>
            <Code language="rust" path="src/features/task/domain/task.rs">{`#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}
`}</Code>
            <p><code>Task</code> é uma <code>struct</code>, um tipo que agrupa os dados de uma tarefa.</p>
            <ul>
              <li><code>id</code> é o identificador em texto, como <code>"task-1"</code>.</li>
              <li><code>name</code> é o nome, como <code>"Estudar Rust"</code>.</li>
              <li><code>description</code> usa <code>Option&lt;String&gt;</code>, que representa um texto opcional. <code>Some(texto)</code> guarda uma descrição, inclusive uma string vazia. <code>None</code> indica que a descrição está ausente.</li>
            </ul>
            <p>Esses dados e as regras que vamos escrever ficam no domínio da API.</p>
            <Subchapter id="o-que-derive-faz" title={<>O que <code>derive</code> faz</>}>
              <p>Uma trait descreve uma capacidade que um tipo pode oferecer. <code>#[derive(Debug, Clone)]</code> pede ao compilador para gerar automaticamente a implementação dessas duas traits para <code>Task</code>.</p>
              <ul>
                <li><strong><code>Debug</code></strong> permite inspecionar os campos da tarefa. Se <code>task</code> for uma tarefa, <code>println!("&#123;task:?&#125;");</code> pode imprimir <code>Task &#123; id: "task-1", name: "Estudar Rust", description: None &#125;</code>.</li>
                <li><strong><code>Clone</code></strong> permite obter uma cópia explícita. <code>let copia = task.clone();</code> cria outra <code>Task</code> com os mesmos dados. A variável <code>task</code> continua disponível depois da cópia.</li>
              </ul>
            </Subchapter>
            <Subchapter id="por-que-a-struct-e-os-campos-tem-pub" title={<>Por que a struct e os campos têm <code>pub</code></>}>
              <p>Em <code>pub struct Task</code>, o <code>pub</code> permite que outros módulos usem o tipo <code>Task</code> pelo caminho do módulo. Cada campo tem sua própria visibilidade. O <code>pub</code> de <code>name</code>, por exemplo, permite ler <code>task.name</code> diretamente. Isso ajuda quando outra parte da API precisa salvar a tarefa ou mostrar seus dados. Os campos públicos também podem ser alterados se a tarefa estiver em uma variável mutável. Vamos usar o construtor para aplicar as regras ao criar uma tarefa.</p>
            </Subchapter>
            <Glossary terms={["option", "strings", "clone", "debug", "trait"]} />
          </Chapter>
          <Chapter {...chapters.acrescenteAValidacaoDoNome}>
            <p>A estrutura já guarda o nome. Agora vamos retirar os espaços das pontas e rejeitar nomes vazios ou longos demais.</p>
            <Code language="rust" path="src/features/task/domain/task.rs">{`const MAX_NAME_LENGTH: usize = 200;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}
`}</Code>
            <p>O <code>pub</code> em <code>pub fn validate_name</code> permite que outros módulos chamem a função. Quando chegarmos ao HTTP, vamos reaproveitá-la para validar os nomes recebidos nas requisições.</p>
            <p>A função devolve um <code>Result&lt;String, String&gt;</code>. <code>Ok</code> carrega o nome pronto para guardar. <code>Err</code> carrega uma mensagem de erro.</p>
            <ol>
              <li><code>trim()</code> tira os espaços do começo e do fim. Por exemplo, <code>"  Estudar  Rust  "</code> vira <code>"Estudar  Rust"</code>, com os espaços do meio preservados.</li>
              <li><code>is_empty()</code> detecta quando o nome ficou vazio. <code>chars().count()</code> mede o texto já limpo. O nome precisa ter de 1 a 200 caracteres. Por exemplo, <code>á</code> conta como um, mesmo ocupando mais de um byte.</li>
              <li><code>to_owned()</code> transforma o trecho devolvido por <code>trim()</code> em uma <code>String</code> que a tarefa pode guardar.</li>
            </ol>
            <Glossary terms={["result", "strings", "iterators", "to_owned", "to_string"]} />
          </Chapter>
          <Chapter {...chapters.acrescenteAValidacaoDaDescricao}>
            <p>A descrição é opcional. Quando houver texto, a validação precisa apenas respeitar o limite de tamanho.</p>
            <Code language="rust" path="src/features/task/domain/task.rs">{`const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}
`}</Code>
            <p>A função nova, <code>validate_description</code>, recebe o texto de uma descrição que está presente. Ela só verifica o limite de 5.000 caracteres. Se estiver dentro do limite, devolve o mesmo texto, com os espaços e as quebras de linha preservados. Uma string vazia também é válida. A função é pública para que o HTTP possa conferir a descrição antes de criar a tarefa.</p>
            <Glossary terms={["option", "strings", "iterators", "result"]} />
          </Chapter>
          <Chapter {...chapters.useAsValidacoesAoCriarATarefa}>
            <p>As duas validações já estão definidas. Use-as em <code>Task::new</code> para verificar os dados na criação.</p>
            <Code language="rust" path="src/features/task/domain/task.rs">{`const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

impl Task {
    pub fn new(id: String, name: String, description: Option<String>) -> Result<Self, String> {
        let name = validate_name(name)?;

        let description = match description {
            Some(text) => Some(validate_description(text)?),
            None => None,
        };

        Ok(Self {
            id,
            name,
            description,
        })
    }
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}
`}</Code>
            <p>Agora <code>Task::new</code> reúne os passos da criação. O <code>pub</code> em <code>pub fn new</code> permite que outro módulo crie uma tarefa por esse caminho e aplique as validações. <code>Result&lt;Self, String&gt;</code> indica que o sucesso contém uma <code>Task</code>, pois <code>Self</code> é o nome do tipo dentro de <code>impl Task</code>.</p>
            <p>Em <code>validate_name(name)?</code>, o <code>?</code> pega o nome limpo quando recebe <code>Ok</code>. Se receber <code>Err</code>, encerra a função e devolve esse erro. Depois, o <code>match</code> valida o texto no caso de <code>Some(text)</code> e mantém <code>None</code> quando a descrição está ausente. Com os dados prontos, <code>Ok(Self &#123; ... &#125;)</code> devolve a tarefa.</p>
            <Glossary terms={["result", "option", "enum_match", "question_mark", "ownership"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOsTestesDoDominio}>
            <p>Com a criação da tarefa pronta, vamos testar as entradas aceitas e os erros de validação.</p>
            <Subchapter id="src-features-task-domain-task-rs" title={<code>src/features/task/domain/task.rs</code>}>
              <Code language="rust" path="src/features/task/domain/task.rs" checkpoint>{`const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

impl Task {
    pub fn new(id: String, name: String, description: Option<String>) -> Result<Self, String> {
        let name = validate_name(name)?;

        let description = match description {
            Some(text) => Some(validate_description(text)?),
            None => None,
        };

        Ok(Self {
            id,
            name,
            description,
        })
    }
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}

#[cfg(test)]
mod tests {
    use crate::features::task::domain::task::*;

    #[test]
    fn trims_name_and_preserves_internal_spaces() {
        let name =
            validate_name("  Estudar  Rust  ".to_string()).expect("o nome deveria ser válido");

        assert_eq!(name, "Estudar  Rust");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_names() {
        for value in ["", " ", "\\t\\n"] {
            assert!(validate_name(value.to_string()).is_err());
        }
    }

    #[test]
    fn counts_name_characters_instead_of_bytes() {
        let text = "á".repeat(MAX_NAME_LENGTH);

        let name = validate_name(format!("  {text}  ")).expect("o limite deveria ser aceito");

        assert_eq!(name, text);
        assert!(validate_name(format!("{text}á")).is_err());
    }

    #[test]
    fn preserves_description_formatting() {
        let text = "  Ler sobre Rust\\nFazer exercícios  ";

        let description =
            validate_description(text.to_string()).expect("a descrição deveria ser válida");

        assert_eq!(description, text);
    }

    #[test]
    fn enforces_description_length_without_trimming() {
        let text = "🦀".repeat(MAX_DESCRIPTION_LENGTH);

        let description = validate_description(text.clone()).expect("o limite deveria ser aceito");

        assert_eq!(description, text);
        assert!(validate_description(format!("{text} ")).is_err());
    }

    #[test]
    fn creates_task_with_validated_fields() {
        let task = Task::new(
            "task-1".to_string(),
            "  Estudar Rust  ".to_string(),
            Some("Ler sobre ownership".to_string()),
        )
        .expect("a tarefa deveria ser criada");

        assert_eq!(task.id, "task-1");
        assert_eq!(task.name, "Estudar Rust");
        assert_eq!(task.description, Some("Ler sobre ownership".to_string()));
    }

    #[test]
    fn accepts_absent_and_empty_descriptions() {
        for description in [None, Some(String::new())] {
            let task = Task::new(
                "task-1".to_string(),
                "Estudar Rust".to_string(),
                description.clone(),
            )
            .expect("a tarefa deveria ser criada");

            assert_eq!(task.description, description);
        }
    }

    #[test]
    fn rejects_task_with_invalid_name() {
        let result = Task::new("task-1".to_string(), "   ".to_string(), None);

        assert!(result.is_err());
    }

    #[test]
    fn rejects_task_with_description_above_limit() {
        let result = Task::new(
            "task-1".to_string(),
            "Estudar Rust".to_string(),
            Some("a".repeat(MAX_DESCRIPTION_LENGTH + 1)),
        );

        assert!(result.is_err());
    }
}
`}</Code>
              <p>O bloco <code>mod tests</code> entrou no fim do arquivo. <code>#[cfg(test)]</code> inclui esse bloco quando o projeto é compilado para executar os testes. Cada função marcada com <code>#[test]</code> vira um caso que o Cargo executa.</p>
              <p>No primeiro teste, <code>assert_eq!</code> compara o nome limpo com o texto esperado. Os demais conferem nomes inválidos, limites de tamanho e a diferença entre uma descrição vazia e uma descrição ausente.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "tests", "macro_bang", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os testes no fim de <code>task.rs</code>, rode a suíte dentro de <code>tasks-api</code>.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O Cargo compila o projeto e executa os testes. No resumo do terminal, procure <code>9 passed</code>, que indica <strong>9 testes aprovados</strong>.</p>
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
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   └── task.rs
│   │       └── mod.rs
│   └── main.rs
└── target/
`}</Code>
            <p>Os testes que você acabou de rodar ficam dentro de <code>task.rs</code>, no bloco <code>mod tests</code>.</p>
            <Glossary terms={["modules", "cargo_artifacts"]} />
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
