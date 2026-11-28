import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Chave estrangeira e ON DELETE CASCADE",
  description: () => <>Uma chave estrangeira garante que uma referência a outra tabela aponte para um registro existente. Com <code>ON DELETE CASCADE</code>, a exclusão do registro referenciado também exclui os registros dependentes, quando a verificação de chaves estrangeiras está ativa.</>,
  references: [
    { label: "Chave estrangeira e ON DELETE CASCADE — documentação", href: "https://www.sqlite.org/foreignkeys.html#fk_actions" },
  ],
} satisfies GlossaryEntry
