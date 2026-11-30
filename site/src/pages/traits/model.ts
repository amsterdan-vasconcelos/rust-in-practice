export type Reference = { title: string; href: string }

export type Example = {
  kind: "program" | "excerpt" | "invalid"
  code: string
  output?: string
  error?: string
}

export type Diagram = {
  kind: "diagram"
  caption: string
  paths: readonly (readonly string[])[]
}

export type Comparison = {
  kind: "table"
  caption: string
  columns: readonly string[]
  rows: readonly (readonly string[])[]
}

export type Section = {
  id: string
  title: string
  blocks: readonly (string | Example | Diagram | Comparison)[]
  terms?: readonly string[]
  references?: readonly Reference[]
}

export type LessonContent = {
  description: string
  sections: readonly Section[]
  glossary: readonly import("../../components/glossary/terms").GlossaryTerm[]
}
