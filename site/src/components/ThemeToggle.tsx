import { createSignal, onSettled, Show } from "solid-js"
import { themeStorageKey } from "../theme"

export function ThemeToggle() {
  const [dark, setDark] = createSignal(false)

  onSettled(() => {
    setDark(document.documentElement.dataset.theme === "dark")
  })

  function toggleTheme() {
    const useDark = !dark()
    const theme = useDark ? "dark" : "light"
    setDark(useDark)
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(themeStorageKey, theme)
    } catch {
      // The current page can still change theme when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      aria-label="Tema escuro"
      aria-pressed={dark() ? "true" : "false"}
      title={dark() ? "Ativar tema claro" : "Ativar tema escuro"}
      class="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink hover:bg-catalog [@media(scripting:none)]:hidden"
      onClick={toggleTheme}
    >
      <Show
        when={dark()}
        fallback={
          <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.9 13.4a9 9 0 0 1-10.3-10.3A9 9 0 1 0 20.9 13.4Z" />
          </svg>
        }
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </Show>
    </button>
  )
}
