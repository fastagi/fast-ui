import type { ComponentProps, ReactNode } from 'react'
import { Card } from '@/components/fastui/card'
import { Roll } from '@/components/fastui/motion'
import { StatusBadge } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

export interface ContextSegment {
  label: string
  tokens: number
}

export interface ContextMeterProps extends Omit<ComponentProps<'div'>, 'title' | 'children' | 'onSelect'> {
  /** What fills the context, largest first. Up to four stay easy to tell apart. */
  segments: ContextSegment[]
  /** Context window size in tokens. */
  limit: number
  /** Share from 0 to 1 where old content is compacted automatically. Leave out if the product does not do that. */
  compactAt?: number
  /** Replaces the sentence under the bar. */
  note?: ReactNode
  /** Name for screen readers. */
  label?: string
}

/** 820, 84k, 1.2M */
export function formatTokens(n: number): string {
  if (n < 1000) return String(Math.round(n))
  if (n < 999_500) return `${n < 9950 ? Number((n / 1000).toFixed(1)) : Math.round(n / 1000)}k`
  return `${Number((n / 1_000_000).toFixed(1))}M`
}

const fills = ['bg-[var(--fu-primary)]', 'bg-[var(--fu-meter)]', 'bg-[var(--fu-meter)] opacity-75', 'bg-[var(--fu-meter)] opacity-50']
const fillAt = (i: number) => fills[Math.min(i, fills.length - 1)]

export function ContextMeter({ segments, limit, compactAt, note, label = '上下文用量', className, ...props }: ContextMeterProps) {
  const used = segments.reduce((sum, s) => sum + Math.max(0, s.tokens), 0)
  const share = limit > 0 ? used / limit : 0
  // Rounded down: 100% must mean full.
  const percent = Math.floor(share * 100 + 1e-9)
  const full = limit > 0 && used >= limit
  const near = !full && share >= (compactAt ?? 0.9)
  const threshold = compactAt === undefined ? undefined : Math.round(compactAt * 100)
  const amount = `${formatTokens(used)} / ${formatTokens(limit)}`
  const sentence = note ?? (threshold === undefined ? undefined : share >= compactAt! ? `已到 ${threshold}%，会自动整理旧内容。` : `到 ${threshold}% 会自动整理旧内容。`)

  return (
    <Card className={cn('w-full', className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="text-[length:var(--fu-text-figure)] font-medium leading-8 tracking-[-0.02em] tabular-nums"><Roll>{`${percent}%`}</Roll></span>
        {full ? <StatusBadge tone="danger">已满</StatusBadge> : near && <StatusBadge tone="warning">快满了</StatusBadge>}
        <span className="ml-auto text-[length:var(--fu-text-2)] tabular-nums text-[var(--fu-ink-3)]">{amount}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, percent)}
        aria-valuetext={`已用 ${percent}%，${amount}`}
        className="relative mb-3.5 mt-3 flex h-1.5 gap-0.5"
      >
        {segments.map((s, i) => s.tokens > 0 && <span key={s.label} className={cn('min-w-0.5 basis-0 rounded-full transition-[flex-grow] duration-[var(--fu-slow)] ease-[var(--fu-ease)] motion-reduce:transition-none', fillAt(i))} style={{ flexGrow: s.tokens }} />)}
        {used < limit && <span className="basis-0 rounded-full bg-[var(--fu-rail)] transition-[flex-grow] duration-[var(--fu-slow)] ease-[var(--fu-ease)] motion-reduce:transition-none" style={{ flexGrow: limit - used }} />}
        {threshold !== undefined && <span aria-hidden className="absolute -inset-y-1 w-px rounded-full bg-[var(--fu-ink-3)]" style={{ left: `${threshold}%` }} />}
      </div>
      {segments.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[length:var(--fu-text-2)] leading-[18px]">
          {segments.map((s, i) => (
            <li key={s.label} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn('size-1.5 rounded-full', fillAt(i))} />
              {s.label} <span className="tabular-nums text-[var(--fu-ink-2)]">{formatTokens(Math.max(0, s.tokens))}</span>
            </li>
          ))}
        </ul>
      )}
      {sentence && <p className="mt-2.5 text-[length:var(--fu-text-2)] leading-[18px] text-[var(--fu-ink-2)]">{sentence}</p>}
    </Card>
  )
}
