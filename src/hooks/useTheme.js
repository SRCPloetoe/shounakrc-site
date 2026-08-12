import { useSyncExternalStore } from 'react'
import { getTheme, subscribeToTheme } from '../lib/theme'

/** Current theme, kept in sync with <html data-theme>. */
export default function useTheme() {
  return useSyncExternalStore(subscribeToTheme, getTheme, () => 'dark')
}
