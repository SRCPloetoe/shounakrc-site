// Whether blog posts use the wide view, saved between visits. A tiny external
// store, like theme.js.

const STORAGE_KEY = 'article-view'
const listeners = new Set()

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'wide'
  } catch {
    return false
  }
}

let wide = readSaved()

export const isWideView = () => wide

export function setWideView(value) {
  wide = value
  try {
    localStorage.setItem(STORAGE_KEY, value ? 'wide' : 'compact')
  } catch {
    // Private mode / storage disabled: the choice just won't persist.
  }
  listeners.forEach((listener) => listener())
}

export function subscribeToView(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
