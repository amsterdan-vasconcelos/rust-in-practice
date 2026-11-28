export const courseTitle = "Listas e tarefas"
export const coursePath = "/listas-e-tarefas"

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
        id: "00-project",
        title: "Crie o projeto de listas e tarefas",
        expectedTests: 0,
        load: () => import("./project"),
      },
    ],
  },
  {
    title: "Listas",
    lessons: [
      {
        id: "01-list-domain",
        title: "Modele o domínio das listas",
        expectedTests: 5,
        load: () => import("./list-domain"),
      },
      {
        id: "02-list-application",
        title: "Implemente e teste os casos de uso de listas",
        expectedTests: 25,
        load: () => import("./list-application"),
      },
      {
        id: "03-list-turso",
        title: "Persista listas com Turso local",
        expectedTests: 37,
        load: () => import("./list-turso"),
      },
      {
        id: "04-list-services",
        title: "Monte os serviços de listas",
        expectedTests: 38,
        load: () => import("./list-services"),
      },
      {
        id: "05-list-http",
        title: "Exponha as rotas de listas",
        expectedTests: 54,
        load: () => import("./list-http"),
      },
    ],
  },
  {
    title: "Tarefas",
    lessons: [
      {
        id: "06-task-domain",
        title: "Modele o domínio das tarefas",
        expectedTests: 62,
        load: () => import("./task-domain"),
      },
      {
        id: "07-task-application",
        title: "Implemente e teste os casos de uso de tarefas",
        expectedTests: 77,
        load: () => import("./task-application"),
      },
      {
        id: "08-task-turso",
        title: "Persista tarefas e preserve o vínculo com a lista",
        expectedTests: 102,
        load: () => import("./task-turso"),
      },
      {
        id: "09-task-services",
        title: "Monte os serviços de tarefas",
        expectedTests: 103,
        load: () => import("./task-services"),
      },
      {
        id: "10-task-http",
        title: "Exponha as rotas de tarefas",
        expectedTests: 128,
        load: () => import("./task-http"),
      },
    ],
  },
  {
    title: "Encerramento",
    lessons: [
      {
        id: "11-quality",
        title: "Finalize a API com testes, formatação e Clippy",
        expectedTests: 128,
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
        : { href: "/axum/", title: "Voltar ao curso de Axum", caption: "Concluiu a API 02?" },
    },
  }
}
