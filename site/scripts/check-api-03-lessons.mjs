import { spawnSync } from "node:child_process"
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, isAbsolute, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { lessons } from "../src/pages/axum/api_03/course.ts"
import { readCheckpoint } from "./read-lesson-checkpoints.mjs"

const { values } = parseArgs({
  options: {
    offline: { type: "boolean" },
    until: { type: "string" },
    "target-dir": { type: "string" },
    "project-root": { type: "string" },
  },
})

const lastLesson = lessons.at(-1)
const lastIndex = values.until ? lessons.findIndex(({ slug }) => slug === values.until) : lessons.length - 1
if (lastIndex < 0) throw new Error("Use o slug de uma aula da API 03 em --until.")

const directory = new URL("../src/pages/axum/api_03/", import.meta.url)
const reference = values["project-root"]
  ? resolve(values["project-root"])
  : fileURLToPath(new URL("../../practice/axum/authentication-and-configuration/", import.meta.url))
const work = await mkdtemp(resolve(tmpdir(), "api03-lessons-"))
const cargoOptions = values.offline ? ["--offline"] : []
const targetDir = values["target-dir"] ?? process.env.CARGO_TARGET_DIR
const env = { ...process.env, CARGO_TARGET_DIR: targetDir ? resolve(targetDir) : resolve(work, "target") }

function cargo(...args) {
  const result = spawnSync("cargo", args, { cwd: work, env, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error("Falha em cargo " + args.join(" ") + "\n" + result.stdout + result.stderr)
  }
  return result.stdout
}

try {
  for (const lesson of lessons.slice(0, lastIndex + 1)) {
    const files = await readCheckpoint(lesson, directory)
    if (lesson.slug === "setup") {
      if (files.length || lesson.expectedTests) throw new Error("A aula de ambiente deve começar sem arquivos Rust.")
      console.log("setup: ambiente, sem compilação")
      continue
    }

    for (const [path, source] of files) {
      if (isAbsolute(path) || path.split(/[\\/]/).includes("..")) {
        throw new Error("Caminho de arquivo inválido no checkpoint " + lesson.slug + ": " + path)
      }
      const filename = resolve(work, path)
      await mkdir(dirname(filename), { recursive: true })
      await writeFile(filename, source)
    }

    const final = lesson === lastLesson
    const flags = final ? [...cargoOptions, "--locked"] : cargoOptions
    if (final) await copyFile(resolve(reference, "Cargo.lock"), resolve(work, "Cargo.lock"))

    cargo("fmt", "--check")
    const output = cargo("test", "--quiet", "--all-targets", ...flags)
    const results = [...output.matchAll(/test result: ok\. (\d+) passed;/g)]
    const passed = results.reduce((sum, match) => sum + Number(match[1]), 0)
    const unixOnlyTests = "unixOnlyTests" in lesson ? lesson.unixOnlyTests : 0
    const expected = lesson.expectedTests - (process.platform === "win32" ? unixOnlyTests : 0)
    if (!results.length || passed !== expected) {
      throw new Error(lesson.slug + ": esperados " + expected + ", passaram " + passed + "\n" + output)
    }
    console.log(lesson.slug + ": " + passed + " testes OK")

    if (final) {
      cargo("clippy", "--all-targets", ...flags, "--", "-D", "warnings")
      console.log("Clippy final: sem avisos")
    }
  }
} finally {
  await rm(work, { recursive: true, force: true })
}
