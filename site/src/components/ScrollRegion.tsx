import type { JSX } from "@solidjs/web"
import { ScrollAreaRoot, ScrollAreaContent, ScrollAreaViewport } from "~/components/ui/scroll-area"
import { createEffect } from "solid-js"

export function ScrollRegion(props: {
  label?: string
  class?: string
  scrollbarWidth?: "auto" | "thin"
  activeItem?: string
  fill?: boolean
  children: JSX.Element
}) {
  let viewport!: HTMLDivElement
  // Keep native scrollbars through the SDK's first measurement during hydration.
  const scrollbar = () => props.scrollbarWidth === "thin" ? "[scrollbar-width:thin]!" : "[scrollbar-width:auto]!"

  createEffect(() => props.activeItem, (activeItem) => {
    if (!activeItem) return

    const observer = new ResizeObserver(() => {
      if (!viewport.clientHeight || viewport.scrollHeight <= viewport.clientHeight) return

      const item = viewport.querySelector(`[data-scroll-item="${CSS.escape(activeItem)}"]`)
      if (!item) return

      const { top } = viewport.getBoundingClientRect()
      const { top: itemTop, bottom: itemBottom } = item.getBoundingClientRect()
      const inset = 4
      const headerHeight = viewport.querySelector<HTMLElement>("[data-scroll-header]")?.offsetHeight ?? 0
      const above = itemTop - top - headerHeight - inset
      const below = itemBottom - top - viewport.clientHeight + inset
      if (above < 0 || below > 0) {
        viewport.scrollBy({ top: above < 0 ? above : below, behavior: "instant" })
      }
    })
    observer.observe(viewport)
    return () => observer.disconnect()
  })

  return (
    <ScrollAreaRoot class={"min-w-0" + (props.fill ? " h-full" : "")}>
      <ScrollAreaViewport
        ref={viewport}
        class={[props.class, scrollbar(), props.fill && "h-full"].filter(Boolean).join(" ")}
        role={props.label ? "region" : undefined}
        aria-label={props.label}
      >
        <ScrollAreaContent>{props.children}</ScrollAreaContent>
      </ScrollAreaViewport>
    </ScrollAreaRoot>
  )
}
