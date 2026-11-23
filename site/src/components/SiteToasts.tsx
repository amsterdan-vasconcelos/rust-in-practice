import { Toast, ToastClose, ToastDescription, ToastRegion, ToastTitle } from "@ui-sdk/solid/toast"

export function SiteToasts() {
  return (
    <ToastRegion
      aria-label="Notificações"
      side="bottom"
      align="end"
      class="fixed right-4 bottom-4 z-20 w-[min(22rem,calc(100%-2rem))]"
    >
      {() => (
        <Toast class="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-xl border border-line bg-surface p-4 text-ink shadow-lg data-[type=error]:border-rust">
          <div>
            <ToastTitle class="font-semibold" />
            <ToastDescription class="text-sm leading-relaxed text-muted" />
          </div>
          <ToastClose
            class="grid size-8 place-items-center rounded-lg border border-line leading-none hover:bg-rust-tint"
            aria-label="Fechar notificação"
          >
            ×
          </ToastClose>
        </Toast>
      )}
    </ToastRegion>
  )
}
