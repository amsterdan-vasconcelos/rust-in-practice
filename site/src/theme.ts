export const themeStorageKey = "rust-em-pratica:theme"
export const traitsReadingStorageKey = "rust-em-pratica:traits:reading"

export const themeBootstrap = `
try {
  const key = ${JSON.stringify(themeStorageKey)};
  let theme = localStorage.getItem(key);
  if (theme !== "light" && theme !== "dark") {
    theme = JSON.parse(localStorage.getItem(${JSON.stringify(traitsReadingStorageKey)}) ?? "null")?.theme;
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
      localStorage.setItem(key, theme);
    }
  } else {
    document.documentElement.dataset.theme = theme;
  }
} catch {}
`
