import { Icon } from "~/components/Icon"
import { createSignal, onSettled } from "solid-js"
import { Toggle } from "~/components/ui/toggle"
import { themeStorageKey } from "../theme"

export function ThemeToggle() {
  const [dark, setDark] = createSignal(false)

  onSettled(() => {
    setDark(document.documentElement.dataset.theme === "dark")
  })

  function toggleTheme(useDark: boolean) {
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
    <Toggle
      variant="outline"
      aria-label="Tema escuro"
      pressed={dark()}
      title={dark() ? "Ativar tema claro" : "Ativar tema escuro"}
      class="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-transparent text-ink hover:bg-catalog aria-pressed:bg-transparent aria-pressed:text-rust-deep aria-pressed:hover:bg-catalog data-[state=on]:bg-transparent data-[state=on]:hover:bg-catalog [@media(scripting:none)]:hidden"
      onPressedChange={toggleTheme}
    >
      <Icon name={dark() ? "sun-high" : "moon-stars"} class="size-5" />
    </Toggle>
  )
}
