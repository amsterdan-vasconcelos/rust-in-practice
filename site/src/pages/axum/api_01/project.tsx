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
import { LessonReview } from "../../../components/lesson/LessonReview";
import { usePageMetadata } from "../../../usePageMetadata";
import { getLessonPage, lessonGroups } from "./course";
import { reviews } from "./reviews";

const objectives = [
    "Criar a pasta tasks-api",
    "Iniciar um projeto Rust com o Cargo",
    "Entender os arquivos criados e rodar o programa",
];

const chapters = {
    crieAPastaDaApi01: {
        id: "2-crie-a-pasta-da-api-01",
        title: "1. Crie a pasta da API 01",
    },
    inicieOProjetoRust: {
        id: "3-inicie-o-projeto-rust",
        title: "2. Inicie o projeto Rust",
    },
    vejaOsArquivosCriados: {
        id: "4-veja-os-arquivos-criados",
        title: "3. Veja os arquivos criados",
    },
    rodeOPrograma: { id: "5-rode-o-programa", title: "4. Rode o programa" },
    confiraSuaArvoreDeArquivos: {
        id: "6-confira-sua-arvore-de-arquivos",
        title: "5. Confira sua árvore de arquivos",
    },
    review: { id: "confira-sua-compreensao", title: "6. Confira sua compreensão" },
};

export default function ProjectLesson() {
    const { lesson, total, pagination } = getLessonPage("00-project");
    usePageMetadata(
        lesson.title + " · API 01 · Rust em Prática",
        objectives.join(". ") + ".",
    );

    return (
        <LessonLayout
            navigation={lessonGroups}
            outline={[objectivesSection, ...Object.values(chapters)]}
        >
            <Lesson>
                <LessonTitle number={lesson.number} total={total}>
                    {lesson.title}
                </LessonTitle>
                <LessonDescription items={objectives} />
                <LessonBody>
                    <Chapter {...chapters.crieAPastaDaApi01}>
                        <p id="1-crie-a-pasta-do-curso" class="scroll-mt-4">
                            Com Rust e <code>xh</code> instalados na aula anterior,
                            abra o terminal no local onde você quer guardar o
                            projeto. Crie uma pasta nova chamada <code>tasks-api</code>
                            {" "}e entre nela. Nas próximas aulas, vamos trabalhar
                            dentro dessa pasta.
                        </p>
                        <Code language="bash">{`mkdir tasks-api
cd tasks-api
`}</Code>
                    </Chapter>
                    <Chapter {...chapters.inicieOProjetoRust}>
                        <p>
                            O Cargo é a ferramenta que vem com o Rust para criar
                            e executar projetos. Rode este comando dentro de{" "}
                            <code>tasks-api</code>.
                        </p>
                        <Code language="bash">{`cargo init --bin --vcs none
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
                                O Cargo usa o nome da pasta, <code>tasks-api</code>,
                                como nome do projeto no <code>Cargo.toml</code>.
                            </li>
                            <li>
                                <code>--vcs none</code> faz o Cargo pular a
                                criação automática de um repositório Git.
                            </li>
                        </ul>
                        <Glossary terms={["cargo", "crate"]} />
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
                            <Code
                                language="rust"
                                path="src/main.rs"
                                checkpoint
                            >{`fn main() {
    println!("Hello, world!");
}
`}</Code>
                            <p>
                                A função <code>main</code> é onde o programa
                                começa. A linha com <code>println!</code>{" "}
                                escreve <code>Hello, world!</code> no terminal.
                            </p>
                        </Subchapter>
                        <Subchapter
                            id="cargo-toml"
                            title={<code>Cargo.toml</code>}
                        >
                            <Code
                                language="toml"
                                path="Cargo.toml"
                                checkpoint
                            >{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
`}</Code>
                            <p>
                                Esse arquivo guarda as configurações do projeto.
                                Em <code>[package]</code>, você encontra o nome,
                                a versão do projeto e a edição do Rust escolhida
                                para ele. A seção <code>[dependencies]</code> é
                                onde serão listadas as bibliotecas que vamos
                                usar. Por enquanto, ela está vazia.
                            </p>
                        </Subchapter>
                        <Glossary terms={["macro_bang", "cargo", "crate"]} />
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
                        <Glossary terms={["cargo_commands"]} />
                    </Chapter>
                    <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
                        <p>Sua árvore de arquivos deve ficar assim.</p>
                        <Code language="text">{`tasks-api/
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
                        <Glossary terms={["cargo_artifacts"]} />
                    </Chapter>
                    <Chapter {...chapters.review}>
                        <p>Com o programa rodando, retome o comando de inicialização e os arquivos gerados pelo Cargo.</p>
                        <LessonReview questions={reviews[lesson.id]} />
                    </Chapter>
                </LessonBody>
            </Lesson>
            <LessonPagination {...pagination} />
        </LessonLayout>
    );
}
