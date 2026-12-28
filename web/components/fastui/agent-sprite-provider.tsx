'use client'

import { useCallback, type ReactNode } from 'react'
import { AgentMarkContext, type AgentRole } from '@/components/fastui/agent-avatar'
import { AgentSprite, type SpriteKind } from '@/components/fastui/agent-sprite'

export type SpriteAssignments = Partial<Record<AgentRole | 'default', SpriteKind | false>>

export const defaultRoleSprites = {
  frontend: 'drift', backend: 'pixel', product: 'spark', qa: 'jelly',
  design: 'bloom', devops: 'ember', security: 'mint', default: 'puff',
} as const satisfies SpriteAssignments

export interface AgentSpriteProviderProps {
  children: ReactNode
  /** False keeps the original icons without remounting descendant controls. */
  enabled?: boolean
  /** An explicit map replaces the defaults. False opts a role out of the fallback. */
  roles?: SpriteAssignments
  /** Exact names override role matching. */
  names?: Readonly<Record<string, SpriteKind | false>>
  /** Animation is reserved for larger avatars. */
  animated?: boolean
}

export function AgentSpriteProvider({ children, enabled = true, roles = defaultRoleSprites, names, animated = false }: AgentSpriteProviderProps) {
  const mark = useCallback((name: string, role: AgentRole | undefined, size: number) => {
    const named = names && Object.hasOwn(names, name) ? names[name] : undefined
    const kind = named ?? (role ? roles[role] : undefined) ?? roles.default
    return kind ? <AgentSprite kind={kind} size={size} dot={size >= 24} animated={animated && size >= 32} /> : null
  }, [roles, names, animated])
  return <AgentMarkContext.Provider value={enabled ? mark : null}>{children}</AgentMarkContext.Provider>
}
