import { mkdir, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { handleRequest } from "../dist/server/server.js"
import { lessons as api01Lessons } from "../src/pages/axum/api_01/course.ts"
import { lessons as api02Lessons } from "../src/pages/axum/api_02/course.ts"
import { lessons as api03Lessons } from "../src/pages/axum/api_03/course.ts"

import { lessons as traitLessons, coursePath as traitsPath } from "../src/pages/traits/manifest.ts"

const routes = [
  "/", "/axum", traitsPath,
  ...traitLessons.map((lesson) => lesson.href),
  ...[...api01Lessons, ...api02Lessons, ...api03Lessons].map((lesson) => lesson.href),
]

for (const route of routes) {
  const response = await handleRequest(new Request(`https://build.invalid${route}`))

  if (!response.ok) {
    throw new Error(`Falha ao gerar ${route}: HTTP ${response.status}`)
  }

  const filename = route === "/" ? "index.html" : `${route.slice(1)}.html`
  const output = join("dist/client", filename)
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, await response.text())
}

console.log(`${routes.length} páginas geradas em dist/client.`)
