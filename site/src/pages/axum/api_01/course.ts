export const courseTitle = "API de tarefas"
export const coursePath = "/api-de-tarefas"

const groups = [
  {
    title: "Fundamentos",
    lessons: [
      {
        id: "setup",
        title: "Prepare o ambiente com mise, Rust e xh",
        expectedTests: 0,
        load: () => import("./setup"),
      },
      {
        id: "00-project",
        title: "Criar o primeiro projeto Rust",
        expectedTests: 0,
        load: () => import("./project"),
      },
      {
        id: "01-domain",
        title: "Entidade Task, strings e validações",
        expectedTests: 9,
        load: () => import("./domain"),
      },
      {
        id: "02-repository-contract",
        title: "O contrato de persistência",
        expectedTests: 9,
        load: () => import("./repository-contract"),
      },
      {
        id: "03-create-usecase",
        title: "Criar tarefas antes de escolher o banco",
        expectedTests: 13,
        load: () => import("./create-usecase"),
      },
    ],
  },
  {
    title: "Banco e serviços",
    lessons: [
      {
        id: "04-turso",
        title: "Persistir tarefas com Turso local",
        expectedTests: 17,
        load: () => import("./turso"),
      },
      {
        id: "05-services",
        title: "Montar os serviços da feature",
        expectedTests: 18,
        load: () => import("./services"),
      },
    ],
  },
  {
    title: "HTTP e revisão",
    lessons: [
      {
        id: "06-http-create",
        title: "Expor POST /tasks com Axum puro",
        expectedTests: 24,
        load: () => import("./http-create"),
      },
      {
        id: "07-list",
        title: "Consultar tarefas com GET /tasks",
        expectedTests: 34,
        load: () => import("./list"),
      },
      {
        id: "08-update",
        title: "Atualizar tarefas com PUT /tasks/{id}",
        expectedTests: 48,
        load: () => import("./update"),
      },
      {
        id: "09-delete",
        title: "Excluir tarefas com DELETE /tasks/{id}",
        expectedTests: 57,
        load: () => import("./delete"),
      },
      {
        id: "10-quality",
        title: "Finalize a API com testes, formatação e Clippy",
        expectedTests: 57,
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
      page: lesson.number,
      pageCount: lessons.length,
      getHref: (page: number) => lessons[page - 1].href,
      previous: previous && { href: previous.href, title: previous.title, caption: "Aula anterior" },
      next: next
        ? { href: next.href, title: next.title, caption: "Próxima aula" }
        : { href: "/axum/", title: "Voltar ao curso de Axum", caption: "Concluiu a API 01?" },
    },
  }
}
