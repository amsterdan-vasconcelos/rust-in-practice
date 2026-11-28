import type { GlossaryEntry } from "../Glossary"

export default {
  label: "mise e shims",
  description: () => <>O mise instala ferramentas e escolhe qual versão o terminal usa. Um <em>shim</em> é um executável intermediário que encaminha o comando para a versão selecionada. <code>mise use -g</code> registra a escolha na configuração do usuário.</>,
  references: [
    { label: "mise e shims — documentação", href: "https://mise.jdx.dev/dev-tools/shims.html" },
  ],
} satisfies GlossaryEntry
