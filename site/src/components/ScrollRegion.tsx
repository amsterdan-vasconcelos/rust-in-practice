import type { JSX } from "@solidjs/web"
import { ScrollArea, ScrollAreaContent, ScrollAreaViewport } from "@ui-sdk/solid/scroll-area"

export function ScrollRegion(props: {
  label?: string
  class?: string
  scrollbarWidth?: "auto" | "thin"
  children: JSX.Element
}) {
  // Keep native scrollbars through the SDK's first measurement during hydration.
  const scrollbar = () => props.scrollbarWidth === "thin" ? "[scrollbar-width:thin]!" : "[scrollbar-width:auto]!"

  return (
    <ScrollArea class="min-w-0">
      <ScrollAreaViewport
        class={[props.class, scrollbar()]}
        role={props.label ? "region" : undefined}
        aria-label={props.label}
      >
        <ScrollAreaContent>{props.children}</ScrollAreaContent>
      </ScrollAreaViewport>
    </ScrollArea>
  )
}
