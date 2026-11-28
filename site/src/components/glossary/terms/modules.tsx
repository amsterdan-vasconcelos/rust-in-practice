import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Módulos e visibilidade",
  description: () => <><code>mod</code> declara um módulo filho. O módulo pode vir de um arquivo ou de uma pasta com <code>mod.rs</code>. <code>pub mod</code> permite que quem tem acesso ao módulo pai use o módulo filho. <code>use crate::</code> importa um nome a partir da raiz da crate.</>,
  references: [
    { label: "Módulos e visibilidade — documentação", href: "https://doc.rust-lang.org/reference/items/modules.html" },
  ],
} satisfies GlossaryEntry
