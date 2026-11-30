import type { JSX } from "@solidjs/web"
import {
  createDrawerController,
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/solid/drawer"
import { ScrollRegion } from "./ScrollRegion"

export function Sidebar(props: {
  label: string
  activeItem?: string
  children: (close: () => void) => JSX.Element
}) {
  const drawer = createDrawerController()
  const panel = (close: () => void) => (
    <ScrollRegion fill activeItem={props.activeItem} scrollbarWidth="thin" class="overflow-y-auto overscroll-contain">
      {props.children(close)}
    </ScrollRegion>
  )

  return (
    <>
      <aside class="fixed top-(--lesson-header-height) bottom-0 hidden w-(--lesson-sidebar-width) border-r border-line bg-surface md:block">
        {panel(() => {})}
      </aside>
      <Drawer side="left" controller={drawer} preventEdgeSwipe>
        <DrawerTrigger class="flex h-14 w-full items-center gap-2 border-b border-line bg-paper px-2 text-left text-sm font-[650] text-ink md:hidden">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M9 5v14" />
          </svg>
          {props.label}
        </DrawerTrigger>
        <DrawerBackdrop class="bg-black/35" />
        <DrawerContent class="flex h-dvh w-[min(21rem,calc(100vw-2rem))] flex-col border-r border-line bg-surface text-ink">
          <div class="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-2">
            <DrawerTitle class="text-base font-[720]">{props.label}</DrawerTitle>
            <DrawerClose class="grid size-11 place-items-center rounded-md text-2xl hover:bg-catalog" aria-label="Fechar navegação">
              ×
            </DrawerClose>
          </div>
          <div class="min-h-0 flex-1">
            {panel(() => { drawer.close() })}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
