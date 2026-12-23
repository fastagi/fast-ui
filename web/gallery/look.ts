import { useSyncExternalStore } from 'react'
import tokens from '../../tokens/themes.json'

export const themes = Object.entries(tokens.themes).map(([id, theme]) => ({ id, title: theme.title, name: theme.name, description: theme.description, color: theme.light.primary, darkColor: theme.dark.primary }))
export const accents = Object.entries(tokens.accents).map(([id, accent]) => ({ id, title: accent.title }))

const listeners = new Set<() => void>()
// Pages are also built outside the browser, where the look is always the default.
const root = typeof document === 'undefined' ? (undefined as never) : document.documentElement
const read = () => `${root.dataset.fuTheme}|${root.classList.contains('dark')}`

export function setLook(next: { theme?: string; dark?: boolean }) {
  if (next.theme) root.dataset.fuTheme = next.theme
  if (next.dark !== undefined) root.classList.toggle('dark', next.dark)
  localStorage.setItem('fastui-look', JSON.stringify({ theme: root.dataset.fuTheme, dark: root.classList.contains('dark') }))
  listeners.forEach((listener) => listener())
}

export function useLook() {
  const [theme, dark] = useSyncExternalStore((fn) => (listeners.add(fn), () => listeners.delete(fn)), read, () => 'clean|false').split('|')
  return { theme, dark: dark === 'true' }
}
