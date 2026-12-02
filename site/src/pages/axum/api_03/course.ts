export const courseTitle = "Autenticação e configuração"
export const coursePath = "/autenticacao-e-configuracao"

const groups = [
  {
    title: "Preparação",
    lessons: [
      {
        id: "setup",
        title: "Prepare o ambiente com mise, Rust e xh",
        expectedTests: 0,
        load: () => import("./setup"),
      },
      {
        id: "project",
        title: "Crie o projeto de autenticação e configuração",
        expectedTests: 0,
        load: () => import("./project"),
      },
    ],
  },
  {
    title: "Contas",
    lessons: [
      {
        id: "user-domain",
        title: "Modele o usuário e as credenciais",
        expectedTests: 15,
        load: () => import("./user-domain"),
      },
      {
        id: "user-application",
        title: "Escreva os casos de uso de cadastro e login",
        expectedTests: 24,
        load: () => import("./user-application"),
      },
      {
        id: "password-hashing",
        title: "Proteja senhas com Argon2id",
        expectedTests: 29,
        load: () => import("./password-hashing"),
      },
    ],
  },
  {
    title: "Listas e tarefas",
    lessons: [
      {
        id: "list-domain",
        title: "Vincule cada lista a uma conta",
        expectedTests: 34,
        load: () => import("./list-domain"),
      },
      {
        id: "list-application",
        title: "Limite as operações de lista ao proprietário",
        expectedTests: 51,
        load: () => import("./list-application"),
      },
      {
        id: "task-domain",
        title: "Identifique tarefas dentro de uma lista",
        expectedTests: 59,
        load: () => import("./task-domain"),
      },
      {
        id: "task-application",
        title: "Proteja os casos de uso de tarefas",
        expectedTests: 75,
        load: () => import("./task-application"),
      },
    ],
  },
  {
    title: "Configuração",
    lessons: [
      {
        id: "configuration",
        title: "Leia a configuração antes de subir a API",
        expectedTests: 89,
        load: () => import("./configuration"),
      },
    ],
  },
  {
    title: "Persistência",
    lessons: [
      {
        id: "database",
        title: "Abra o SQLite e aplique a primeira migração",
        expectedTests: 103,
        load: () => import("./database"),
      },
      {
        id: "user-sqlite",
        title: "Guarde contas e procure o usuário pelo e-mail",
        expectedTests: 111,
        load: () => import("./user-sqlite"),
      },
      {
        id: "list-sqlite",
        title: "Filtre listas pela conta no SQLite",
        expectedTests: 123,
        load: () => import("./list-sqlite"),
      },
      {
        id: "task-sqlite",
        title: "Autorize tarefas por meio da lista",
        expectedTests: 146,
        load: () => import("./task-sqlite"),
      },
      {
        id: "services",
        title: "Monte os serviços de usuários, listas e tarefas",
        expectedTests: 150,
        load: () => import("./services"),
      },
    ],
  },
  {
    title: "Sessões e HTTP",
    lessons: [
      {
        id: "sessions",
        title: "Emita, renove e encerre sessões",
        expectedTests: 150,
        load: () => import("./sessions"),
      },
      {
        id: "http-foundation",
        title: "Prepare o HTTP e os limites do servidor",
        expectedTests: 153,
        load: () => import("./http-foundation"),
      },
      {
        id: "auth-http",
        title: "Suba a API e experimente cadastro e login",
        expectedTests: 163,
        load: () => import("./auth-http"),
      },
      {
        id: "list-http",
        title: "Exponha listas protegidas por conta",
        expectedTests: 171,
        load: () => import("./list-http"),
      },
      {
        id: "task-http",
        title: "Exponha tarefas com autorização pela lista",
        expectedTests: 198,
        load: () => import("./task-http"),
      },
    ],
  },
  {
    title: "Verificação",
    lessons: [
      {
        id: "auth-tests",
        title: "Comprove o isolamento com duas contas",
        expectedTests: 211,
        load: () => import("./auth-tests"),
      },
      {
        id: "http-tests",
        title: "Verifique entradas, limites e contrato HTTP",
        expectedTests: 259,
        load: () => import("./http-tests"),
      },
      {
        id: "quality",
        title: "Teste o processo e finalize a API",
        expectedTests: 275,
        unixOnlyTests: 9,
        load: () => import("./quality"),
      },
    ],
  },
] as const

export type LessonId = (typeof groups)[number]["lessons"][number]["id"]

let lessonNumber = 0

export const lessonGroups = groups.map((group) => ({
  title: group.title,
  lessons: group.lessons.map((lesson) => {
    const slug = lesson.id.replace(/^\d+-/, "")
    return { ...lesson, slug, number: ++lessonNumber, href: `${coursePath}/${slug}` }
  }),
}))

export const lessons = lessonGroups.flatMap((group) => group.lessons)

export const breadcrumbs = [
  { label: "Início", href: "/" },
  { label: "Axum", href: "/axum/" },
  { label: courseTitle },
]

export function getLessonPage(id: LessonId) {
  const index = lessons.findIndex((lesson) => lesson.id === id)
  const lesson = lessons[index]
  const previous = index > 0 ? lessons[index - 1] : undefined
  const next = lessons.at(index + 1)

  return {
    lesson,
    total: lessons.length,
    pagination: {
      previous: previous && { href: previous.href, title: previous.title, caption: "Aula anterior" },
      next: next
        ? { href: next.href, title: next.title, caption: "Próxima aula" }
        : { href: "/axum/", title: "Voltar ao curso de Axum", caption: "Concluiu a API 03?" },
    },
  }
}
