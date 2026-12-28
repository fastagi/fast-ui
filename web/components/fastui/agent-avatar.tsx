'use client'

import { Bot, CodeXml, Database, FlaskConical, Layers, PenTool, Server, ShieldCheck, type LucideIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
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
}

const roles: [RegExp, LucideIcon][] = [
  [/前端|front[ -]?end/i, CodeXml],
  [/后端|back[ -]?end/i, Database],
  [/产品|product/i, Layers],
  [/测试|质量|\bqa\b|\btest(?:ing|er)?\b/i, FlaskConical],
  [/设计|design/i, PenTool],
  [/运维|devops/i, Server],
  [/安全|security/i, ShieldCheck],
]

function AgentMark({ name, symbol }: Pick<AgentAvatarProps, 'name' | 'symbol'>) {
  const clean = name.trim()
  const Icon = symbol ?? roles.find(([pattern]) => pattern.test(clean))?.[1]
  if (Icon) return <Icon className="fu-agent-mark" aria-hidden />
  if (!clean) return <Bot className="fu-agent-mark" aria-hidden />
  const parts = clean.split(/\s+/)
  const initial = Array.from(parts[0])[0] + (parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '')
  return <svg aria-hidden viewBox="0 0 24 24" className="size-full">
    <text x="12" y="12" dy=".35em" textAnchor="middle" fill="currentColor" fontSize={parts.length > 1 ? 11 : 14}>{initial.toUpperCase()}</text>
  </svg>
}

export function AgentAvatar({ name, kind = 'agent', size = 28, initial, symbol, src, className, style, ...props }: AgentAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const agent = kind === 'agent'
  return (
    <span role="img" aria-label={name}
      className={cn('inline-grid shrink-0 select-none place-items-center overflow-hidden font-medium leading-none',
        agent ? 'fu-agent-avatar' : 'bg-[var(--fu-surface)] text-[var(--fu-ink)] shadow-[inset_0_0_0_1px_var(--fu-line)]', className)}
      data-compact={agent && size <= 20 ? true : undefined}
      style={{ zoom: 'var(--fu-scale)', width: size, height: size, borderRadius: agent ? `calc(${size}px * var(--fu-r-avatar))` : 999, fontSize: Math.max(11, Math.round(size * 0.43)), ...style }}
      {...props}
    >
      {src && src !== failedSrc ? (
        <img src={src} alt="" onError={() => setFailedSrc(src)} className="size-full object-cover" />
      ) : (
        initial || (agent ? <AgentMark name={name} symbol={symbol} /> : Array.from(name.trim())[0])
      )}
    </span>
  )
}
