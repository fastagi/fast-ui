import { useSyncExternalStore } from 'react'
import tokens from '../../tokens/themes.json'
import { defaults, normalize, resolveLook, type Look } from './theme-design'

export const themes = Object.entries(tokens.themes).map(([id, theme]) => ({ id: id as Look['theme'], title: theme.title, name: theme.name, description: theme.description, color: theme.light.primary, darkColor: theme.dark.primary }))
export const accents = Object.entries(tokens.accents).map(([id, accent]) => ({ id, title: accent.title }))
const listeners = new Set<() => void>()
const key = 'fastui-look'
let current = defaults
let applied: string[] = []

function apply(look: Look) {
  current = look
  const root = document.documentElement
  root.dataset.fuTheme = look.theme
  root.classList.toggle('dark', look.dark)
  const vars = resolveLook(look).vars
  // A brand adds variables that the next look may not set.
  for (const name of applied) if (!(name in vars)) root.style.removeProperty(`--fu-${name}`)
  applied = Object.keys(vars)
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(`--fu-${name}`, value)
  listeners.forEach((listener) => listener())
}

export function restoreLook() {
  let saved = defaults
  try { saved = normalize(JSON.parse(localStorage.getItem(key) ?? '{}')) } catch { /* Storage may be disabled. */ }
  apply(saved)
}

export function syncLook(event: StorageEvent) {
  if (event.key === key || event.key === null) restoreLook()
}

export function setLook(next: Partial<Look>) {
  const base = next.theme ? { ...defaults, dark: current.dark, material: current.material } : current
  apply(normalize({ ...base, ...next }))
  try { localStorage.setItem(key, JSON.stringify(current)) } catch { /* Session-only updates still work. */ }
}

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}
export function useLook() {
  return useSyncExternalStore(subscribe, () => current, () => defaults)
}
