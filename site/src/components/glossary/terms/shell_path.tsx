import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Shell e PATH",
  description: () => <>O shell interpreta os comandos que você digita. A variável <code>PATH</code>, chamada <code>Path</code> no Windows, lista as pastas em que ele procura executáveis. Alterações de ativação podem exigir abrir um novo terminal.</>,
  references: [
    { label: "Shell e PATH — documentação", href: "https://mise.jdx.dev/shell-setup.html" },
  ],
} satisfies GlossaryEntry
