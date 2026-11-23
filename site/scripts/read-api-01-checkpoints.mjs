import { readFile } from "node:fs/promises"
import ts from "typescript"
import { lessons } from "../src/pages/axum/api_01/course.ts"

async function readCheckpoint(lesson) {
  const filename = lesson.slug + ".tsx"
  const url = new URL("../src/pages/axum/api_01/" + filename, import.meta.url)
  const source = ts.createSourceFile(filename, await readFile(url, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const files = new Map()

  function visit(node) {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(source) === "Code") {
      const attrs = node.openingElement.attributes.properties.filter(ts.isJsxAttribute)
      if (attrs.some((attr) => attr.name.getText(source) === "checkpoint")) {
        const path = attrs.find((attr) => attr.name.getText(source) === "path")?.initializer
        const values = node.children.filter((child) => !ts.isJsxText(child) || child.text.trim() !== "")
        const content = values.length === 1 && ts.isJsxExpression(values[0]) ? values[0].expression : undefined
        if (!path || !ts.isStringLiteral(path) || !content || !ts.isNoSubstitutionTemplateLiteral(content)) {
          throw new Error(filename + " precisa de path literal e código sem interpolação em cada checkpoint.")
        }
        if (files.has(path.text)) throw new Error(filename + " repete o checkpoint de " + path.text)
        files.set(path.text, content.text)
      }
    }
    ts.forEachChild(node, visit)
  }

  visit(source)
  return { id: lesson.id, expectedTests: lesson.expectedTests, files: [...files] }
}

console.log(JSON.stringify(await Promise.all(lessons.map(readCheckpoint))))
