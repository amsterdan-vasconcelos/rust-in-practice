import { Glossary } from "../../../components/glossary/Glossary";
import { Code } from "../../../components/lesson/Code";
import {
    Chapter,
    Lesson,
    LessonBody,
    LessonDescription,
    LessonTitle,
    Subchapter,
    objectivesSection,
} from "../../../components/lesson/Lesson";
import { LessonLayout } from "../../../components/lesson/LessonLayout";
import { LessonPagination } from "../../../components/lesson/LessonPagination";
import { usePageMetadata } from "../../../usePageMetadata";
import { breadcrumbs, getLessonPage, lessonGroups } from "./course";

const objectives = [
    "Criar a pasta do curso e a pasta da API 01",
    "Iniciar um projeto Rust com o Cargo",
    "Entender os arquivos criados e rodar o programa",
];

const chapters = {
    crieAPastaDoCurso: {
        id: "1-crie-a-pasta-do-curso",
        title: "1. Crie a pasta do curso",
    },
    crieAPastaDaApi01: {
        id: "2-crie-a-pasta-da-api-01",
        title: "2. Crie a pasta da API 01",
    },
    inicieOProjetoRust: {
        id: "3-inicie-o-projeto-rust",
        title: "3. Inicie o projeto Rust",
    },
    vejaOsArquivosCriados: {
        id: "4-veja-os-arquivos-criados",
        title: "4. Veja os arquivos criados",
    },
    rodeOPrograma: { id: "5-rode-o-programa", title: "5. Rode o programa" },
    confiraSuaArvoreDeArquivos: {
        id: "6-confira-sua-arvore-de-arquivos",
        title: "6. Confira sua árvore de arquivos",
    },
};

export default function ProjectLesson() {
    const { lesson, total, pagination } = getLessonPage("00-project");
    usePageMetadata(
        lesson.title + " · API 01 · Rust em Prática",
        objectives.join(". ") + ".",
    );

    return (
        <LessonLayout
            breadcrumbs={breadcrumbs}
            navigation={lessonGroups}
            outline={[objectivesSection, ...Object.values(chapters)]}
        >
            <Lesson>
                <LessonTitle number={lesson.number} total={total}>
                    {lesson.title}
                </LessonTitle>
                <LessonDescription items={objectives} />
                <LessonBody>
                    <Chapter {...chapters.crieAPastaDoCurso}>
                        <p>
                            Abra o terminal no local onde você quer guardar seus
                            projetos. Crie a pasta <code>rust-in-practice</code>{" "}
                            e entre nela. Dentro dessa pasta, você vai criar o
                            projeto de tarefas.
                        </p>
                        <Code language="bash">
                            {`mkdir rust-in-practice
cd rust-in-practice`}
                        </Code>
                    </Chapter>
                    <Chapter {...chapters.crieAPastaDaApi01}>
                        <p>
                            Dentro de <code>rust-in-practice</code>, crie a pasta{" "}
                            <code>practice/axum/tasks-api</code> e entre nela. Nas próximas
                            aulas, vamos trabalhar dentro de <code>tasks-api</code>.
                        </p>
                        <Code language="bash">{`mkdir -p practice/axum/tasks-api
cd practice/axum/tasks-api
`}</Code>
                        <p>
                            A opção <code>-p</code> cria também as pastas{" "}
                            <code>practice</code> e <code>axum</code> se elas
                            ainda não existirem.
                        </p>
                    </Chapter>
                    <Chapter {...chapters.inicieOProjetoRust}>
                        <p>
                            O Cargo é a ferramenta que vem com o Rust para criar
                            e executar projetos. Rode este comando dentro de{" "}
                            <code>tasks-api</code>.
                        </p>
                        <Code language="bash">{`cargo init --bin --name tasks-api-01 --vcs none
`}</Code>
                        <p>Cada parte do comando tem uma função.</p>
                        <ul>
                            <li>
                                <code>cargo init</code> prepara a pasta atual
                                como um projeto Rust.
                            </li>
                            <li>
                                <code>--bin</code> escolhe o modelo de programa
                                executável, com um arquivo{" "}
                                <code>src/main.rs</code>.
                            </li>
                            <li>
                                <code>--name tasks-api-01</code> define o nome
                                do projeto no Cargo. A pasta continua se
                                chamando <code>tasks-api</code>.
                            </li>
                            <li>
                                <code>--vcs none</code> faz o Cargo pular a
                                criação de um repositório Git dentro da pasta.
                                O projeto pode fazer parte de um repositório
                                inicializado na pasta principal do curso.
                            </li>
                        </ul>
                        <Glossary terms={["cargo"]} />
                    </Chapter>
                    <Chapter {...chapters.vejaOsArquivosCriados}>
                        <p>
                            Abra <code>tasks-api</code> no seu editor. Estes são os
                            dois arquivos que o Cargo já criou.
                        </p>
                        <Subchapter
                            id="src-main-rs"
                            title={<code>src/main.rs</code>}
                        >
                            <p>
                                A função <code>main</code> é onde o programa
                                começa. A linha com <code>println!</code>{" "}
                                escreve <code>Hello, world!</code> no terminal.
                            </p>
                            <Code
                                language="rust"
                                path="src/main.rs"
                                checkpoint
                            >{`fn main() {
    println!("Hello, world!");
}
`}</Code>
                            <Glossary terms={["macro_bang"]} />
                        </Subchapter>
                        <Subchapter
                            id="cargo-toml"
                            title={<code>Cargo.toml</code>}
                        >
                            <p>
                                Esse arquivo guarda as configurações do projeto.
                                Em <code>[package]</code>, você encontra o nome,
                                a versão do projeto e a edição do Rust escolhida
                                para ele. A seção <code>[dependencies]</code> é
                                onde serão listadas as bibliotecas que vamos
                                usar. Por enquanto, ela está vazia.
                            </p>
                            <Code
                                language="toml"
                                path="Cargo.toml"
                                checkpoint
                            >{`[package]
name = "tasks-api-01"
version = "0.1.0"
edition = "2024"

[dependencies]
`}</Code>
                            <Glossary terms={["cargo"]} />
                        </Subchapter>
                    </Chapter>
                    <Chapter {...chapters.rodeOPrograma}>
                        <p>
                            Ainda no terminal, dentro de <code>tasks-api</code>,
                            peça ao Cargo para compilar e executar o programa.
                        </p>
                        <Code language="bash">{`cargo run
`}</Code>
                        <p>
                            A última linha no terminal deve ser{" "}
                            <code>Hello, world!</code>.
                        </p>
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
            │   └── main.rs
            └── target/
`}</Code>
                        <p>
                            O Cargo gera <code>Cargo.lock</code> e{" "}
                            <code>target/</code> ao executar o projeto. A pasta{" "}
                            <code>target/</code> guarda os arquivos da
                            compilação.
                        </p>
                    </Chapter>
                </LessonBody>
            </Lesson>
            <LessonPagination {...pagination} />
        </LessonLayout>
    );
}
