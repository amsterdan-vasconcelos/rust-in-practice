import type { JSX } from "@solidjs/web"
import { createSignal, For, onSettled } from "solid-js"
import { Card } from "~/components/ui/card"
import { GlossaryProvider } from "../glossary/Glossary"

export function Lesson(props: { children: JSX.Element }) {
  let article!: HTMLElement
  const [contentWidth, setContentWidth] = createSignal<number>()

  onSettled(() => {
    const observer = new ResizeObserver(([entry]) => setContentWidth(entry.contentRect.width))
    observer.observe(article)
    return () => observer.disconnect()
  })

  return (
    <GlossaryProvider contentWidth={contentWidth()}>
      <article ref={article} aria-labelledby="lesson-title">{props.children}</article>
    </GlossaryProvider>
  )
}

export function LessonNumber(props: { number: number; total: number }) {
  return <p class="eyebrow">Aula {String(props.number).padStart(2, "0")} de {props.total}</p>
}

export function LessonTitle(props: { number: number; total: number; children: JSX.Element }) {
  return (
    <header class="mb-[1.12rem] sm:mb-6 sm:pt-[.65rem]">
      <LessonNumber number={props.number} total={props.total} />
      <h1 class="mt-[.7rem] max-w-[18ch] text-[clamp(2.15rem,9vw,3.5rem)] leading-[1.015] font-[790] tracking-[-.068em] wrap-anywhere sm:text-[clamp(2.7rem,5.1vw,4.6rem)]" id="lesson-title">{props.children}</h1>
    </header>
  )
}

export const objectivesSection = { id: "objectives-title", title: "Objetivo" }

export function LessonDescription(props: { items: readonly string[] }) {
  return (
    <Card role="region" class="grid scroll-mt-4 gap-[.6rem] rounded-xl border border-rust-line bg-rust-tint p-[.95rem] sm:px-[1.35rem] sm:py-[1.12rem]" aria-labelledby={objectivesSection.id}>
      <h2 class="text-[1.32rem] tracking-[-.035em]" id={objectivesSection.id}>O que você vai fazer</h2>
      <ul class="grid list-disc gap-[.3rem] ps-[1.35rem] text-[.95rem] leading-[1.5] marker:text-rust">
        <For each={props.items}>{(item) => <li>{item}</li>}</For>
      </ul>
    </Card>
  )
}

export function LessonBody(props: { children: JSX.Element }) {
  return <div class="inline-code mt-[1.8rem] grid min-w-0 gap-[1.17rem] leading-[1.72] wrap-anywhere text-ink [&>section+section]:pt-[.6rem] [&_a]:text-rust-deep [&_a]:underline [&_a]:underline-offset-[.19em] [&_a:hover]:decoration-[.15em] [&_li+li]:mt-[.22rem] [&_ol]:list-decimal [&_ol]:ps-[1.35rem] [&_ul]:list-disc [&_ul]:ps-[1.35rem]">{props.children}</div>
}

export type ChapterHeading = { id: string; title: string }

export function Chapter(props: ChapterHeading & { children: JSX.Element }) {
  return (
    <section class="grid min-w-0 gap-[.95rem]" aria-labelledby={props.id}>
      <h2 class="scroll-mt-4 text-[2rem] tracking-[-.045em] text-ink" id={props.id}>{props.title}</h2>
      {props.children}
    </section>
  )
}

export function Subchapter(props: { id?: string; title: JSX.Element; children: JSX.Element }) {
  return (
    <section class="grid min-w-0 gap-[.95rem]" aria-labelledby={props.id}>
      <h3 class="scroll-mt-4 text-[1.26rem] tracking-[-.021em] text-ink" id={props.id}>{props.title}</h3>
      {props.children}
    </section>
  )
}
