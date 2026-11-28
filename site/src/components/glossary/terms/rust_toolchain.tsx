import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Toolchain Rust",
  description: () => <>Uma toolchain é o conjunto de ferramentas de desenvolvimento de uma versão de Rust. Ela inclui <code>rustc</code> e Cargo. <code>stable</code> seleciona o canal estável. A compilação de executáveis também pode precisar do linker do sistema.</>,
  references: [
    { label: "Toolchain Rust — documentação", href: "https://doc.rust-lang.org/book/ch01-01-installation.html" },
  ],
} satisfies GlossaryEntry
