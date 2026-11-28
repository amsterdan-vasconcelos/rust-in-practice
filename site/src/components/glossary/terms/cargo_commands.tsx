import type { GlossaryEntry } from "../Glossary"

export default {
  label: "cargo run, test e fmt",
  description: () => <><code>cargo run</code> compila e executa o binário. <code>cargo test</code> compila e executa os testes. Um filtro como <code>cargo test list_tasks</code> restringe os nomes executados após a compilação. <code>cargo fmt</code> chama o rustfmt para formatar os arquivos.</>,
  references: [
    { label: "cargo run, test e fmt — documentação", href: "https://doc.rust-lang.org/cargo/commands/index.html" },
  ],
} satisfies GlossaryEntry
