import type { GlossaryEntry } from "../Glossary"

export default {
  label: "tokio::task::spawn_blocking",
  description: () => <>O Tokio usa <code>spawn_blocking</code> para rodar uma função síncrona em um pool de threads voltado a trabalho bloqueante. A função e o resultado precisam poder ser enviados entre threads. O <code>JoinHandle</code> permite aguardar a tarefa com <code>.await</code> e receber seu resultado ou o erro da execução.</>,
  references: [
    { label: "spawn_blocking — documentação do Tokio", href: "https://docs.rs/tokio/1.54.1/tokio/task/fn.spawn_blocking.html" },
  ],
} satisfies GlossaryEntry
