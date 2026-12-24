'use client'

import { useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export interface AgentAvatarProps extends ComponentProps<'span'> {
  /** Also the source of the agent's mark: the same name always draws the same mark. */
  name: string
  /** Agents are soft-cornered squares, people are circles. Shape carries the difference, not color. */
  kind?: 'agent' | 'person'
  /** Edge length in px. */
  size?: number
  /** One or two characters. Replaces the agent's mark; people default to the first character of the name. */
  initial?: string
  /** Picture. Falls back to the mark or initial when it fails to load. */
  src?: string
}

/** Four quarter discs (one per corner), a disc and a square, each in a 10x10 tile. */
const tiles = ['M0 0H10A10 10 0 0 1 0 10Z', 'M10 0V10A10 10 0 0 1 0 0Z', 'M10 10H0A10 10 0 0 1 10 0Z', 'M0 10V0A10 10 0 0 1 10 10Z', 'M0 5a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z', 'M0 0H10V10H0Z']

/** FNV-1a with a final mix, so names that differ by one character still land far apart. */
function hash(text: string) {
  let h = 0x811c9dc5
  for (const char of text) h = Math.imul(h ^ char.codePointAt(0)!, 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

/** Two by two tiles, one of them in the lighter color. */
function AgentMark({ name }: { name: string }) {
  let seed = hash(name.trim())
  const take = (n: number) => {
    const value = seed % n
    seed = Math.floor(seed / n)
    return value
  }
  const light = take(4)
  return (
    <svg aria-hidden viewBox="0 0 21 21" className="size-[64%]">
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={tiles[take(tiles.length)]} transform={`translate(${(i % 2) * 11} ${i > 1 ? 11 : 0})`} className={i === light ? 'fill-[var(--fu-meter)]' : 'fill-[var(--fu-on-soft)]'} />
      ))}
    </svg>
  )
}

export function AgentAvatar({ name, kind = 'agent', size = 28, initial, src, className, style, ...props }: AgentAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  return (
    <span
      role="img"
      aria-label={name}
      className={cn('inline-grid shrink-0 select-none place-items-center overflow-hidden font-medium leading-none', kind === 'agent' ? 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]' : 'bg-[var(--fu-surface)] text-[var(--fu-ink)] shadow-[inset_0_0_0_1px_var(--fu-line)]', className)}
      style={{ width: size, height: size, borderRadius: kind === 'agent' ? `calc(${size}px * var(--fu-r-avatar))` : 999, fontSize: Math.max(11, Math.round(size * 0.43)), ...style }}
      {...props}
    >
      {src && src !== failedSrc ? (
        <img src={src} alt="" onError={() => setFailedSrc(src)} className="size-full object-cover" />
      ) : (
        initial || (kind === 'agent' ? <AgentMark name={name} /> : Array.from(name)[0])
      )}
    </span>
  )
}
