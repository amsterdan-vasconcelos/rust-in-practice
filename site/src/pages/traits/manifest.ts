export const coursePath = "/traits-em-pratica"
export const courseTitle = "Traits em prática"

export const lessons = [
  { slug: "contratos", title: "Traits como contratos" },
  { slug: "iterator-e-collect", title: "Iterator, FromIterator e collect" },
  { slug: "composicao-e-heranca", title: "Composição e herança" },
  { slug: "capacidades-independentes", title: "Capacidades independentes" },
  { slug: "implementacoes-condicionais", title: "Implementações condicionais e blanket implementations" },
  { slug: "wrappers", title: "Wrappers e composição de comportamentos" },
  { slug: "enums-e-newtypes", title: "Enums, traits e newtypes" },
  { slug: "desenho-de-contratos", title: "Desenho de contratos" },
  { slug: "generics-impl-e-dyn", title: "Generics, impl Trait e dyn Trait" },
  { slug: "composicao-do-processamento", title: "Composição que determina o processamento" },
].map((lesson, index) => ({
  ...lesson,
  number: index + 1,
  href: coursePath + "/" + lesson.slug,
}))

const homeBreadcrumb = { label: "Início", href: "/" }

export const courseBreadcrumbs = [homeBreadcrumb, { label: courseTitle }]

export function getLessonBreadcrumbs(title: string) {
  return [homeBreadcrumb, { label: courseTitle, href: coursePath }, { label: title }]
}

export const article = {
  title: "Thinking in Traits, de Matthias Endler",
  href: "https://corrode.dev/blog/thinking-in-traits/",
}
