import { useIsRouting, useLocation } from "@solidjs/router"
import type { JSX } from "@solidjs/web"
import { Button } from "@ui-sdk/solid/button"
import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/solid/progress"
import { Show } from "solid-js"
import { Breadcrumb, type BreadcrumbItem } from "./Breadcrumb"
import { SiteToasts } from "./SiteToasts"
import { ThemeToggle } from "./ThemeToggle"

const sourceUrl = "https://github.com/amsterdan-vasconcelos/rust-in-practice"

function SiteBrand() {
  return (
    <a class="inline-flex w-max items-center gap-[.42rem] font-heading text-[1.05rem] leading-none font-[750] tracking-[-.045em] sm:gap-[.62rem] sm:text-[1.2rem]" href="/">
      <span
        class="grid size-[29px] place-items-center rounded-[7px] bg-rust-button font-mono text-[.84rem] leading-none font-medium tracking-[-.065em] text-white sm:size-[34px] sm:rounded-lg"
        aria-hidden="true"
      >
        {">_"}
      </span>
      <span>Rust em Prática<span class="text-rust">.</span></span>
    </a>
  )
}

export function SiteLayout(props: {
  getBreadcrumbs: (pathname: string) => readonly BreadcrumbItem[] | undefined
  children: JSX.Element
}) {
  const isRouting = useIsRouting()
  const location = useLocation()
  const breadcrumbs = () => props.getBreadcrumbs(location.pathname)

  return (
    <>
      <a
        class="fixed top-3 left-3 z-40 -translate-y-[180%] rounded-lg bg-ink px-4 py-3 text-paper focus:translate-y-0"
        href="#conteudo"
      >
        Ir para o conteúdo
      </a>
      <header class={["border-b border-line bg-paper", breadcrumbs() && "sticky top-0 z-30"]}>
        <div class={[
          "page-width items-center gap-x-2 sm:gap-x-6",
          breadcrumbs()
            ? "grid h-[calc(var(--lesson-header-height)-1px)] grid-cols-[1fr_auto] grid-rows-[1fr_auto] pb-2 md:grid-cols-[1fr_auto_1fr] md:grid-rows-1 md:pb-0"
            : "flex min-h-[60px] justify-between sm:min-h-[72px]",
        ]}>
          <SiteBrand />
          <Show when={breadcrumbs()}>
            {(items) => (
              <Breadcrumb items={items()} class="col-span-2 row-start-2 min-w-0 justify-self-center text-center md:col-span-1 md:col-start-2 md:row-start-1 [&_ol]:justify-center" />
            )}
          </Show>
          <div class="col-start-2 row-start-1 flex items-center justify-self-end gap-1.5 sm:gap-2 md:col-start-3">
            <ThemeToggle />
            <Button
              class="inline-flex min-h-11 items-center rounded-lg border border-line px-2.5 py-[.55rem] text-[.88rem] font-[660] hover:bg-catalog sm:px-[.85rem]"
              render={(linkProps) => <a {...linkProps} href={sourceUrl} target="_blank" rel="noopener" />}
            >
              GitHub
            </Button>
          </div>
        </div>
      </header>
      <Show when={isRouting()}>
        <Progress aria-label="Carregando página" value={null} class="fixed inset-x-0 top-0 z-40">
          <ProgressTrack class="h-1 overflow-hidden bg-rust-tint">
            <ProgressIndicator class="h-full w-full bg-rust motion-safe:animate-pulse" />
          </ProgressTrack>
        </Progress>
      </Show>
      {props.children}
      <footer class={["border-t border-line", breadcrumbs() && "relative z-20 bg-paper"]}>
        <div class="page-width flex flex-wrap items-center justify-between gap-x-6 gap-y-[.85rem] py-6">
          <SiteBrand />
          <a class="text-[.9rem] text-muted underline underline-offset-[.2em]" href={sourceUrl} target="_blank" rel="noopener">
            Código do projeto no GitHub
          </a>
        </div>
      </footer>
      <SiteToasts />
    </>
  )
}
