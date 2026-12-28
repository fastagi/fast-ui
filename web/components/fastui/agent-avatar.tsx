'use client'

import { Bot, CodeXml, Database, FlaskConical, Layers, PenTool, Server, ShieldCheck, type LucideIcon } from 'lucide-react'
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface AgentAvatarProps extends ComponentProps<'span'> {
  /** Full accessible name. Known role labels have a line icon. */
  name: string
  kind?: 'agent' | 'person'
  /** Edge length in CSS px. */
  size?: number
  initial?: string
  /** Optional explicit role icon. Images and initials take precedence. */
  symbol?: LucideIcon
  src?: string
  /** Optional explicit role for localized or custom names. */
  agentRole?: AgentRole
}

const roles = {
  frontend: [/前端|front[ -]?end/i, CodeXml],
  backend: [/后端|back[ -]?end/i, Database],
  product: [/产品|product/i, Layers],
  qa: [/测试|质量|\bqa\b|\btest(?:ing|er)?\b/i, FlaskConical],
  design: [/设计|design/i, PenTool],
  devops: [/运维|devops/i, Server],
  security: [/安全|security/i, ShieldCheck],
} as const

export type AgentRole = keyof typeof roles
const roleKeys = Object.keys(roles) as AgentRole[]
export const AgentMarkContext = createContext<((name: string, role: AgentRole | undefined, size: number) => ReactNode) | null>(null)

function AgentMark({ name, symbol, agentRole }: Pick<AgentAvatarProps, 'name' | 'symbol' | 'agentRole'>) {
  const clean = name.trim()
  const Icon = symbol ?? (agentRole && roles[agentRole][1])
  if (Icon) return <Icon className="fu-agent-mark" aria-hidden />
  if (!clean) return <Bot className="fu-agent-mark" aria-hidden />
  const parts = clean.split(/\s+/)
  const initial = Array.from(parts[0])[0] + (parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '')
  return <svg aria-hidden viewBox="0 0 24 24" className="size-full">
    <text x="12" y="12" dy=".35em" textAnchor="middle" fill="currentColor" fontSize={parts.length > 1 ? 11 : 14}>{initial.toUpperCase()}</text>
  </svg>
}

export function AgentAvatar({ name, kind = 'agent', size = 28, initial, symbol, src, agentRole, className, style, ...props }: AgentAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const agent = kind === 'agent'
  const renderMark = useContext(AgentMarkContext)
  const role = agentRole ?? roleKeys.find((key) => roles[key][0].test(name.trim()))
  const image = src && src !== failedSrc
  const mark = agent && !image && !initial && !symbol ? renderMark?.(name, role, size) : null
  return (
    <span role="img" aria-label={name}
      className={cn('inline-grid shrink-0 select-none place-items-center overflow-hidden font-medium leading-none',
        agent ? (mark ? 'fu-agent-custom' : 'fu-agent-avatar') : 'bg-[var(--fu-surface)] text-[var(--fu-ink)] shadow-[inset_0_0_0_1px_var(--fu-line)]', className)}
      data-compact={agent && size <= 20 ? true : undefined}
      style={{ zoom: 'var(--fu-scale)', width: size, height: size, borderRadius: mark ? 0 : agent ? `calc(${size}px * var(--fu-r-avatar))` : 999, fontSize: Math.max(11, Math.round(size * 0.43)), ...style }}
      {...props}
    >
      {image ? (
        <img src={src} alt="" onError={() => setFailedSrc(src)} className="size-full object-cover" />
      ) : (
        initial || mark || (agent ? <AgentMark name={name} symbol={symbol} agentRole={role} /> : Array.from(name.trim())[0])
      )}
    </span>
  )
}
