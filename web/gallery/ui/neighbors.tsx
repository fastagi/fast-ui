import { useEnglish, displayName } from '../locale'
import { cn } from '@/lib/utils'
import { Link } from '../router'

/** Previous and next page, in the order of the list. */
export function Neighbors({ items, href }: { items: { href: string; title: string; name: string }[]; href: string }) {
  const en = useEnglish()
  const at = items.findIndex((item) => item.href === href)
  const sides = [{ word: en ? 'Previous' : '上一个', item: items[at - 1] }, { word: en ? 'Next' : '下一个', item: items[at + 1] }]
  return (
    <nav aria-label={en ? 'Adjacent components' : '相邻组件'} className="mt-14 grid gap-3 sm:grid-cols-2">
      {sides.map(({ word, item }, i) => item ? (
        <Link key={word} href={item.href} className={cn('rounded-[10px] bg-[var(--fu-surface)] px-4 py-3 [box-shadow:var(--fu-shadow)] transition-[box-shadow] hover:[box-shadow:var(--fu-shadow-hover)]', i === 1 && 'sm:text-right')}>
          <span className="block text-[12px] leading-[18px] text-[var(--fu-ink-3)]">{word}</span>
          <span className="text-[13px] font-medium leading-5">{en ? displayName(item.name) : item.title}{!en && <span className="ml-1.5 font-normal text-[var(--fu-ink-3)]">{item.name}</span>}</span>
        </Link>
      ) : <span key={word} aria-hidden className="max-sm:hidden" />)}
    </nav>
  )
}
