import { Icon } from "~/components/Icon"
import type { JSX } from "@solidjs/web"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { Separator } from "~/components/ui/separator"
import { createContext, createSignal, For, Show, useContext } from "solid-js"
import { ScrollRegion } from "../ScrollRegion"
import { terms, type GlossaryTerm } from "./terms"

type GlossaryReference = {
  label: string
  href: string
}

export type GlossaryEntry = {
  label: string
  description: () => JSX.Element
  example?: () => JSX.Element
  steps?: () => JSX.Element
  implementation?: () => JSX.Element
  references: readonly [GlossaryReference, ...GlossaryReference[]]
}

const GlossaryContext = createContext<(term: GlossaryTerm) => void>()

export function GlossaryProvider(props: { children: JSX.Element; contentWidth?: number }) {
  const [selectedTerm, setSelectedTerm] = createSignal<GlossaryTerm>()
  const term = () => {
    const key = selectedTerm()
    return key ? terms[key] : undefined
  }

  return (
    <GlossaryContext value={setSelectedTerm}>
      <Dialog>
        {props.children}
        <DialogContent showCloseButton={false}
          style={props.contentWidth ? { width: props.contentWidth + "px" } : undefined}
          class="block h-fit max-h-[calc(100dvh-1.6rem)] w-[44rem] max-w-[calc(100%-1.6rem)] overflow-hidden rounded-[17px] border border-line bg-surface p-0 text-ink shadow-[0_22px_70px_#170d0870] sm:max-w-[calc(100%-1.6rem)]"
        >
          <ScrollRegion scrollbarWidth="thin" class="my-2 me-[.35rem] max-h-[calc(100dvh-2.6rem)] overflow-auto p-[clamp(1.15rem,4vw,1.9rem)]">
              <div class="flex items-center justify-between gap-4">
                <p class="eyebrow">Glossário Rust</p>
                <DialogClose
                  class="size-11 shrink-0 rounded-lg border border-line bg-paper hover:bg-rust-tint"
                  aria-label="Fechar glossário"
                >
                  <Icon name="x" class="size-5" />
                </DialogClose>
              </div>
              <Show when={term()} keyed>
                {(term: GlossaryEntry) => (
                  <>
                    <DialogTitle class="mt-[.65rem] mb-[.55rem] text-[2.2rem] tracking-[-.05em]">
                      {term.label}
                    </DialogTitle>
                    <DialogDescription class="inline-code leading-[1.65] text-muted">
                      {term.description()}
                    </DialogDescription>
                    {term.example?.()}
                    {term.steps && <ol class="inline-code mt-4 list-decimal space-y-[.65rem] ps-[1.35rem] leading-[1.65] text-muted">{term.steps()}</ol>}
                    {term.implementation?.()}
                    <section class="mt-6 border-t border-line pt-4">
                      <h3 class="text-base font-[650]">Referências</h3>
                      <ul class="mt-2 list-disc space-y-2 ps-5 text-sm leading-relaxed text-muted">
                        <For each={term.references}>
                          {(reference) => (
                            <li>
                              <a
                                class="text-rust-deep underline underline-offset-2"
                                href={reference.href}
                                target="_blank"
                                rel="noopener"
                              >
                                {reference.label}
                              </a>
                            </li>
                          )}
                        </For>
                      </ul>
                    </section>
                  </>
                )}
              </Show>
          </ScrollRegion>
        </DialogContent>
      </Dialog>
    </GlossaryContext>
  )
}

export function Glossary(props: { terms: readonly GlossaryTerm[] }) {
  const selectTerm = useContext(GlossaryContext)
  if (!selectTerm) throw new Error("Glossary precisa de um GlossaryProvider.")

  return (
    <div role="group" aria-label="Glossário do capítulo">
      <Separator decorative class="h-px bg-line" />
      <div class="flex flex-wrap items-center gap-x-[.4rem] gap-y-[.2rem] pt-[.35rem] text-sm text-muted">
        <span class="font-[650]">Glossário</span>
        <For each={props.terms}>{(term) => (
          <DialogTrigger
            class="min-h-8 rounded-sm px-[.35rem] py-1 font-[620] wrap-anywhere text-rust-deep underline decoration-dotted underline-offset-[.2em] hover:bg-rust-tint"
            onClick={() => selectTerm(term)}
            data-glossary={term}
          >
            {terms[term].label}
          </DialogTrigger>
        )}</For>
      </div>
    </div>
  )
}
