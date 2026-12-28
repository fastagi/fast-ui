import { useSyncExternalStore } from 'react'
import { defaultRoleSprites } from '@/components/fastui/agent-sprite-provider'
import { spriteKinds, type SpriteKind } from '@/components/fastui/agent-sprite'

export type ProductRole = keyof typeof defaultRoleSprites
export type AvatarConfig = { enabled: boolean; animated: boolean; roles: Record<ProductRole, SpriteKind | false> }
export const roleNames: Record<ProductRole, [string, string]> = {
  frontend: ['前端', 'Frontend'], backend: ['后端', 'Backend'], product: ['产品', 'Product'], qa: ['测试', 'QA'],
  design: ['设计', 'Design'], devops: ['运维', 'DevOps'], security: ['安全', 'Security'], default: ['其他助手', 'Other agents'],
}
export const roleIds = Object.keys(roleNames) as ProductRole[]
export const defaultAvatars: AvatarConfig = { enabled: false, animated: false, roles: defaultRoleSprites }
const key = 'fastui-product-avatars-v1'
const listeners = new Set<() => void>()
let config = defaultAvatars

export function normalizeAvatars(value: unknown): AvatarConfig {
  if (!value || typeof value !== 'object') return defaultAvatars
  const input = value as Partial<AvatarConfig>
  const roles: AvatarConfig['roles'] = { ...defaultRoleSprites }
  for (const id of roleIds) {
    const kind = input.roles?.[id]
    if (kind === false || (kind && spriteKinds.includes(kind))) roles[id] = kind
  }
  return { enabled: input.enabled === true, animated: input.animated === true, roles }
}
function notify() { listeners.forEach(fn => fn()) }
export function restoreAvatars() {
  try { config = normalizeAvatars(JSON.parse(localStorage.getItem(key) ?? 'null')) } catch { config = defaultAvatars }
  notify()
}
export function setAvatars(patch: Partial<AvatarConfig>) {
  config = normalizeAvatars({ ...config, ...patch })
  try { localStorage.setItem(key, JSON.stringify(config)) } catch { /* Session only */ }
  notify()
}
export function syncAvatars(event: StorageEvent) {
  if (event.key === key || event.key === null) restoreAvatars()
}
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}
export function useAvatars() {
  return useSyncExternalStore(subscribe, () => config, () => defaultAvatars)
}

export function avatarCode(value: AvatarConfig) {
  return `'use client'

import type { ReactNode } from 'react'
import { AgentSpriteProvider } from '@/components/fastui/agent-sprite-provider'

export function ProductAvatars({ children }: { children: ReactNode }) {
  return (
    <AgentSpriteProvider enabled={${value.enabled}} animated={${value.animated}} roles={${JSON.stringify(value.roles, null, 2).replaceAll('\n', '\n    ')}}>
      {children}
    </AgentSpriteProvider>
  )
}`
}
