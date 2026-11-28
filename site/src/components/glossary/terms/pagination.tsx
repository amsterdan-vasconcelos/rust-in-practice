import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Paginação com limite e deslocamento",
  description: () => <>O limite define o máximo de itens que uma página devolve. O deslocamento indica quantos itens pular. Uma ordenação estável entre os pedidos facilita repetir a mesma página. Buscar um item a mais que o limite permite detectar se há uma próxima página.</>,
  references: [
    { label: "Paginação com limite e deslocamento — documentação", href: "https://www.sqlite.org/lang_select.html#the_limit_clause" },
  ],
} satisfies GlossaryEntry
