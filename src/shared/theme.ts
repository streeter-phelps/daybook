import { createStore, onStorageChange } from './storage'

// index.html applies a saved choice before first paint; keep the key in step.
const THEME_KEY = 'daybook.theme'
export type Theme = 'light' | 'dark'

const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

/** Follows the system until the user picks a theme. */
const currentTheme = (): Theme => savedTheme() ?? (systemDark.matches ? 'dark' : 'light')

const store = createStore<{ theme: Theme }>({ theme: currentTheme() })
export const useTheme = () => store.use().theme

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  store.set({ theme })
}

apply(store.get().theme)
systemDark.addEventListener('change', () => apply(currentTheme()))
onStorageChange(THEME_KEY, () => apply(currentTheme()))

export function toggleTheme() {
  const theme = store.get().theme === 'dark' ? 'light' : 'dark'
  apply(theme)
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // The theme still applies until the page is closed.
  }
}
