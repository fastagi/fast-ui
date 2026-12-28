import { useEnglish, translate } from '../locale'
import { cn } from '@/lib/utils'

export function LibraryFilters({ filters, pick, onChange, inline }: {
  filters: { id: string; title: string; count: number }[]
  pick: string
  inline?: boolean
  onChange: (id: string) => void
}) {
  const en = useEnglish()
  return (
    <div role="group" aria-label={en ? 'Filter by category' : '按类别筛选'} className={cn('flex flex-wrap gap-x-5', !inline && 'mb-6 mt-6 border-b border-[var(--fu-line)]')}>
      {filters.map(({ id, title, count }) => (
        <button key={id} type="button" aria-pressed={pick === id} onClick={() => onChange(id)}
          className={cn('inline-flex h-11 cursor-pointer items-center gap-1.5 border-b-2 text-[13px] transition-colors',
            pick === id ? 'border-[var(--fu-primary)] font-medium text-[var(--fu-on-soft)]' : 'border-transparent text-[var(--fu-ink-2)] hover:text-[var(--fu-ink)]')}>
          {en ? translate(title) : title}<span className="text-xs tabular-nums text-[var(--fu-ink-3)]">{count}</span>
        </button>
      ))}
    </div>
  )
}
