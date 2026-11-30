import { createSignal, onSettled } from "solid-js"

const MOBILE_QUERY = "(width < 50.0625rem)"

export function useIsMobile(fallback = false) {
  const [isMobile, setIsMobile] = createSignal(fallback)
  onSettled(() => {
    const mql = window.matchMedia(MOBILE_QUERY)
    const onChange = (event: MediaQueryListEvent | MediaQueryList) => {
      setIsMobile(event.matches)
    }
    mql.addEventListener("change", onChange)
    onChange(mql)
    return () => mql.removeEventListener("change", onChange)
  })
  return isMobile
}
