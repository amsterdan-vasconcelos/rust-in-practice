import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Instalar o mise no Linux ou no Windows",
  "Instalar Rust e xh, as duas ferramentas obrigatórias do curso",
  "Conferir se rustc, cargo e xh estão disponíveis no terminal",
]

const chapters = {
  linux: { id: "instale-o-mise-no-linux", title: "1. Instale o mise no Linux ou no WSL" },
  windows: { id: "instale-o-mise-no-windows", title: "2. Instale o mise no Windows" },
  tools: { id: "instale-rust-e-xh", title: "3. Instale Rust e xh" },
  verify: { id: "confira-as-ferramentas", title: "4. Confira as ferramentas" },
  review: { id: "confira-sua-compreensao", title: "5. Confira sua compreensão" },
}

export default function SetupLesson() {
  const { lesson, total, pagination } = getLessonPage("setup")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout breadcrumbs={breadcrumbs} navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Antes de criar a API, prepare o terminal. O <strong>mise</strong> instala e seleciona versões das ferramentas. Escolha a instalação do seu sistema e depois avance para Rust e <code>xh</code>. Se você já usa o mise, pode ir direto para a instalação das ferramentas. <a href="https://mise.jdx.dev/installing-mise.html">Guia oficial de instalação do mise</a></p>
          <Chapter {...chapters.linux}>
            <p>Se estiver no Linux ou no terminal de uma distribuição WSL, execute somente o comando correspondente ao seu shell.</p>
            <Subchapter title="Bash">
              <Code language="bash">{`curl -fsSL https://mise.run/bash | sh
`}</Code>
              <p>O comando baixa e executa o instalador oficial. Ele coloca o mise em <code>~/.local/bin</code> e adiciona sua ativação ao <code>~/.bashrc</code>.</p>
            </Subchapter>
            <Subchapter title="Zsh">
              <Code language="bash">{`curl -fsSL https://mise.run/zsh | sh
`}</Code>
              <p>Essa variante instala o mise e ativa a ferramenta nos próximos terminais Zsh por meio do <code>.zshrc</code>.</p>
            </Subchapter>
            <p>Abra um novo terminal e avance para o capítulo 3. Se usar outro shell ou se sua distribuição oferecer o mise no gerenciador de pacotes, consulte as instruções do seu ambiente. <a href="https://mise.jdx.dev/installing-mise.html">Métodos de instalação do mise</a> · <a href="https://mise.jdx.dev/shell-setup.html">Ativação por shell</a></p>
          </Chapter>
          <Chapter {...chapters.windows}>
            <p>Para usar o Windows sem WSL, abra o PowerShell e execute as duas linhas na mesma janela.</p>
            <Code language="text">{`$env:MISE_INSTALL_SHIMS_PATH = '1'
irm https://mise.run/powershell | iex
`}</Code>
            <p>A primeira linha pede ao instalador que também adicione ao <code>Path</code> os atalhos das ferramentas gerenciadas pelo mise. A segunda baixa e executa o instalador oficial. Feche e reabra o PowerShell para que ele leia o <code>Path</code> atualizado. <a href="https://mise.jdx.dev/installing-mise.html#powershell-script">Instalação oficial no PowerShell</a></p>
          </Chapter>
          <Chapter {...chapters.tools}>
            <p>Rust e <code>xh</code> são as duas ferramentas obrigatórias do curso. O Rust inclui o compilador <code>rustc</code> e o Cargo, que usaremos para criar, compilar e testar o projeto. O <code>xh</code> é o cliente HTTP de terminal que usaremos para enviar requisições à API.</p>
            <Code language="bash">{`mise --version
`}</Code>
            <p>Se o mise mostrar sua versão, instale as ferramentas abaixo no mesmo terminal.</p>
            <Code language="bash">{`mise use -g rust@stable
`}</Code>
            <p><code>rust@stable</code> seleciona o canal estável. A opção <code>-g</code> registra a escolha como padrão do seu usuário, disponível mesmo antes de criar a pasta do projeto. <a href="https://mise.jdx.dev/lang/rust.html">Rust no mise</a></p>
            <Code language="bash">{`mise use -g xh@latest
`}</Code>
            <p><code>xh@latest</code> instala a versão mais recente do cliente HTTP e também a registra na configuração do seu usuário. O comando que você vai digitar nas aulas é <code>xh</code>. <a href="https://github.com/ducaale/xh">Documentação do xh</a></p>
            <p>Para compilar Rust, o sistema também precisa de um linker. No Windows com a toolchain MSVC, instale as ferramentas de compilação C++ do Visual Studio e o Windows SDK, se ainda não estiverem presentes. No Linux, use GCC ou Clang pelo gerenciador de pacotes da distribuição. <a href="https://doc.rust-lang.org/stable/book/ch01-01-installation.html">Requisitos de compilação do Rust por sistema</a></p>
          </Chapter>
          <Chapter {...chapters.verify}>
            <p>Confira que os comandos das próximas aulas funcionam diretamente no terminal. Se precisar, abra uma nova janela após a instalação.</p>
            <Code language="bash">{`rustc --version
`}</Code>
            <p>Use Rust 1.95 ou superior para a versão do Toasty usada nesta API.</p>
            <Code language="bash">{`cargo --version
`}</Code>
            <p>O Cargo deve mostrar sua versão. Você vai usá-lo para criar o projeto na próxima aula.</p>
            <Code language="bash">{`xh --version
`}</Code>
            <p>O <code>xh</code> deve mostrar sua versão. Na aula de HTTP, você vai usá-lo para criar e consultar listas no servidor local.</p>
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
