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
  "Inicializar uma crate binária em authentication-and-configuration",
  "Conferir a primeira execução com Cargo"
]

const chapters = [
  { id: "crie-a-pasta-e-inicialize-a-crate", title: "1. Crie a pasta e inicialize a crate" },
  { id: "confira-os-arquivos-gerados", title: "2. Confira os arquivos gerados" },
  { id: "execute-o-projeto", title: "3. Execute o projeto" },
  { id: "confira-os-arquivos-desta-aula", title: "4. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "5. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("project")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Vamos construir uma API em que Lia e Rui podem usar o mesmo servidor sem enxergar as listas um do outro. Cada conta vai ter sua sessão e o acesso ao SQLite vai respeitar quem fez a requisição. Comece em uma pasta vazia.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Do diretório ao primeiro binário</p>
            <ol class="grid gap-1">
              <li>Crie a pasta própria da API.</li>
              <li>Confira o manifesto e a função que inicia o programa.</li>
              <li>Rode o binário antes de adicionar dependências.</li>
            </ol>
          </Card>
          <p>Os blocos com caminho mostram o conteúdo dos arquivos. Os exemplos com título próprio ajudam a conferir um comando ou a saída esperada.</p>
          <Chapter {...chapters[0]}>
            <p>No terminal, vá até a pasta em que guarda seus projetos. Crie uma pasta para esta API e inicialize a crate nesse diretório.</p>
            <Code language="bash">{`mkdir authentication-and-configuration
cd authentication-and-configuration
cargo init --bin --vcs none --name todo-api --edition 2024
`}</Code>
            <p><code>mkdir</code> cria a pasta e <code>cd</code> entra nela. <code>cargo init</code> usa o diretório atual. A opção <code>--bin</code> escolhe um executável, <code>--vcs none</code> dispensa um repositório Git, <code>--name todo-api</code> dá nome ao pacote e ao binário, e <code>--edition 2024</code> seleciona a edição do Rust.</p>
            <CodeExample language="bash" title="Terminal — confira a pasta atual">{`pwd
`}</CodeExample>
            <p>Rode na pasta que acabou de criar. O último segmento do caminho precisa ser <code>authentication-and-configuration</code>, pois é ali que <code>cargo init</code> cria os arquivos.</p>
            <Glossary terms={["cargo", "crate", "shell_path"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>O Cargo já criou os dois arquivos abaixo. Confira os conteúdos para reconhecer o manifesto e o ponto de entrada.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <p>O Cargo gerou este manifesto para que a crate tenha um nome e uma edição conhecidos. Abra o arquivo e compare com o resultado da inicialização.</p>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
`}</Code>
              <p>O manifesto declara o pacote, sua versão e a edição de Rust. A seção de dependências fica vazia até o primeiro tipo que precisar de uma biblioteca.</p>
            </Subchapter>
            <Subchapter title={<code>src/main.rs</code>}>
              <p>O arquivo liga a raiz do binário aos módulos que o Cargo precisa carregar. Confira o que é declarado e o que roda quando o processo entra em <code>main</code>.</p>
              <Code language="rust" path="src/main.rs" checkpoint>{`fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>main é o ponto de entrada do programa. println! imprime a mensagem e termina o processo.</p>
            </Subchapter>
            <Glossary terms={["crate", "macro_bang", "cargo_artifacts"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Continue dentro de authentication-and-configuration. Agora confirme que a crate que você criou roda.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>O programa deve imprimir Hello, world!. Depois de rodar, Cargo.lock e target/ aparecem na pasta do projeto.</p>
            <CodeExample language="text" title="Saída do programa">{`Hello, world!
`}</CodeExample>
            <p>O Cargo imprime mensagens da compilação. A linha acima vem do <code>println!</code> que roda dentro de <code>main</code>.</p>
            <Glossary terms={["cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/
└── main.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
