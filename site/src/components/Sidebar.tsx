import { Icon } from "~/components/Icon"
import type { JSX } from "@solidjs/web"
import { createSignal } from "solid-js"
import {
  Sidebar as SolidSidebar,
  SidebarContent,
  SidebarProvider,
} from "~/components/ui/sidebar"
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "~/components/ui/sheet"
import { ScrollRegion } from "./ScrollRegion"

export function Sidebar(props: {
  label: string
  activeItem?: string
  children: (close: () => void) => JSX.Element
}) {
  const [open, setOpen] = createSignal(false)

  const panel = (close: () => void) => (
    <SidebarContent class="min-h-0 overflow-hidden">
      <ScrollRegion fill activeItem={props.activeItem} scrollbarWidth="thin" class="overflow-y-auto overscroll-contain">
        {props.children(close)}
      </ScrollRegion>
    </SidebarContent>
  )

  return (
    <SidebarProvider class="block min-h-0" style={{ "--sidebar-width": "var(--lesson-sidebar-width)" }}>
      <aside class="fixed top-(--lesson-header-height) bottom-0 hidden w-(--lesson-sidebar-width) border-r border-line bg-surface md:block" aria-label={props.label}>
        <SolidSidebar collapsible="none" class="w-full">
          {panel(() => {})}
        </SolidSidebar>
      </aside>
      <Sheet open={open()} onOpenChange={setOpen}>
        <SheetTrigger class="flex h-14 w-full items-center gap-2 border-b border-line bg-paper px-2 text-left text-sm font-[650] text-ink md:hidden">
          <Icon name="layout-sidebar" class="size-5" />
          {props.label}
        </SheetTrigger>
        <SheetContent side="left" showCloseButton={false} class="h-dvh gap-0 data-[side=left]:w-[min(21rem,calc(100vw-2rem))]">
          <SheetHeader class="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-line px-4 py-2">
            <SheetTitle class="text-base font-[720]">{props.label}</SheetTitle>
            <SheetClose class="grid size-11 place-items-center rounded-md hover:bg-catalog" aria-label="Fechar navegação">
              <Icon name="x" class="size-5" />
            </SheetClose>
          </SheetHeader>
          {panel(() => setOpen(false))}
        </SheetContent>
      </Sheet>
    </SidebarProvider>
  )
}
