import { lessons } from "../src/pages/axum/api_01/course.ts"
import { readCheckpoint } from "./read-lesson-checkpoints.mjs"

const directory = new URL("../src/pages/axum/api_01/", import.meta.url)
const checkpoints = await Promise.all(lessons.map(async (lesson) => ({
  id: lesson.id,
  expectedTests: lesson.expectedTests,
  files: await readCheckpoint(lesson, directory),
})))

console.log(JSON.stringify(checkpoints))
