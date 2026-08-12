// Theme lives on <html data-theme>, set before first paint by the inline
// script in index.html. This is a tiny external store over that attribute so
// React reads it through useSyncExternalStore rather than duplicating it in
// component state.

const STORAGE_KEY = 'theme'
const listeners = new Set()

export function getTheme() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Private mode / storage disabled: the choice just won't persist.
  }
  listeners.forEach((listener) => listener())
}

export function toggleTheme() {
  setTheme(getTheme() === 'light' ? 'dark' : 'light')
}

export function subscribeToTheme(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
