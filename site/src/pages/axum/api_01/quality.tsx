import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"

const objectives = [
  "Localizar o router e os testes de cada operação",
  "Entender duas sugestões do Clippy usadas na trilha",
  "Conferir formatação, avisos e testes da API completa",
]

const chapters = {
  leiaAOrganizacaoDoHttp: { id: "1-leia-a-organizacao-do-http", title: "1. Leia a organização do HTTP" },
  entendaDuasSugestoesDoClippy: { id: "2-entenda-duas-sugestoes-do-clippy", title: "2. Entenda duas sugestões do Clippy" },
  confiraOProjeto: { id: "3-confira-o-projeto", title: "3. Confira o projeto" },
  confiraSuaArvoreDeArquivos: { id: "4-confira-sua-arvore-de-arquivos", title: "4. Confira sua árvore de arquivos" },
}

export default function QualityLesson() {
  const { lesson, total, pagination } = getLessonPage("10-quality")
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
          <p>O CRUD está completo. Nesta aula, vamos conferir como ficaram os módulos e rodar as ferramentas de qualidade da API 01.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>.</p>
          <Chapter {...chapters.leiaAOrganizacaoDoHttp}>
            <p><strong>Trecho de <code>src/app/mod.rs</code></strong></p>
            <Code language="rust">{`pub mod router;

#[cfg(test)]
mod tests;
`}</Code>
            <p>O <code>router.rs</code> monta as rotas. O <code>#[cfg(test)]</code> carrega <code>app/tests/mod.rs</code> quando compilamos os testes. Dentro dessa pasta, cada operação tem seu próprio arquivo e <code>support.rs</code> concentra as funções compartilhadas.</p>
            <p>Essa estrutura já foi montada durante as aulas. Use os trechos desta revisão para acompanhar a leitura dos arquivos que você tem.</p>
            <Glossary terms={["cfg_test"]} />
          </Chapter>
          <Chapter {...chapters.entendaDuasSugestoesDoClippy}>
            <p><strong>Antes</strong></p>
            <Code language="rust">{`let mut repository = InMemoryTaskRepository::default();
repository.fail_on_save = true;
`}</Code>
            <p><strong>Depois</strong></p>
            <Code language="rust">{`let repository = InMemoryTaskRepository {
    fail_on_save: true,
    ..Default::default()
};
`}</Code>
            <p>Na segunda versão, inicializamos o campo que queremos mudar no próprio literal. <code>..Default::default()</code> preenche os demais campos com seus valores padrão. Essa é a forma usada nos testes da trilha.</p>
            <p><strong>Conversão de uma descrição opcional</strong></p>
            <Code language="rust">{`let description = description.map(|text| text.to_string());
`}</Code>
            <p><code>map</code> chama a função quando existe texto, transforma o <code>&amp;str</code> em <code>String</code> e mantém o valor dentro de <code>Some</code>. Se o valor inicial for <code>None</code>, o resultado também é <code>None</code>.</p>
            <Glossary terms={["default", "option", "map", "to_string"]} />
          </Chapter>
          <Chapter {...chapters.confiraOProjeto}>
            <p>Com a revisão dos arquivos concluída, rode as ferramentas de qualidade na raiz da API.</p>
            <Code language="bash">{`cargo fmt --check
cargo clippy --all-targets
cargo test
`}</Code>
            <p><code>cargo fmt --check</code> confere a formatação. O Clippy aponta padrões que podem ser melhorados. Com <code>--all-targets</code>, ele revisa também os arquivos de teste. <code>cargo test</code> executa esses testes.</p>
            <p>A suíte completa deve ter <strong>57 testes aprovados</strong>. Você também pode consultar o <a href={"https://github.com/amsterdan-vasconcelos/rust-in-practice/blob/main/practice/axum/tasks-api/docs/http-api.md"}>contrato HTTP</a> para experimentar as rotas com o servidor local.</p>
          </Chapter>
          <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
            <p>Sua árvore de arquivos deve ficar assim.</p>
            <Code language="text">{`rust-in-practice/
└── practice/
    └── axum/
        └── tasks-api/
            ├── Cargo.lock
            ├── Cargo.toml
            ├── src/
            │   ├── app/
            │   │   ├── mod.rs
            │   │   ├── router.rs
            │   │   └── tests/
            │   │       ├── create_task.rs
            │   │       ├── delete_task.rs
            │   │       ├── list_tasks.rs
            │   │       ├── mod.rs
            │   │       ├── support.rs
            │   │       └── update_task.rs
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
            │   │       │       ├── delete_task.rs
            │   │       │       ├── list_tasks.rs
            │   │       │       ├── mod.rs
            │   │       │       ├── test_repository.rs
            │   │       │       └── update_task.rs
            │   │       ├── domain/
            │   │       │   ├── mod.rs
            │   │       │   └── task.rs
            │   │       ├── infra/
            │   │       │   ├── http/
            │   │       │   │   ├── mod.rs
            │   │       │   │   └── axum/
            │   │       │   │       ├── create_task.rs
            │   │       │   │       ├── delete_task.rs
            │   │       │   │       ├── list_tasks.rs
            │   │       │   │       ├── mod.rs
            │   │       │   │       ├── routes.rs
            │   │       │   │       ├── task_response.rs
            │   │       │   │       └── update_task.rs
            │   │       │   ├── mod.rs
            │   │       │   ├── services.rs
            │   │       │   └── repositories/
            │   │       │       ├── mod.rs
            │   │       │       └── turso/
            │   │       │           ├── delete_task.rs
            │   │       │           ├── find_tasks.rs
            │   │       │           ├── mod.rs
            │   │       │           ├── save_task.rs
            │   │       │           ├── task_row.rs
            │   │       │           ├── tests/
            │   │       │           │   ├── deletes.rs
            │   │       │           │   ├── mod.rs
            │   │       │           │   ├── queries.rs
            │   │       │           │   ├── saves.rs
            │   │       │           │   ├── support.rs
            │   │       │           │   └── updates.rs
            │   │       │           ├── turso_task_repository.rs
            │   │       │           └── update_task.rs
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
            <p>Se você já iniciou o servidor, a pasta <code>tasks-api</code> também pode conter <code>tasks.db</code> e arquivos auxiliares do banco.</p>
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
