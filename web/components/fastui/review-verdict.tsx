import { Check, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Card } from '@/components/fastui/card'
import { toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

/** accepted means passed with a known defect. */
export type Verdict = 'passed' | 'accepted' | 'rejected'

const verdicts: Record<Verdict, { label: string; tone: Tone; icon: LucideIcon }> = {
  passed: { label: '通过', tone: 'success', icon: Check },
  accepted: { label: '带缺陷通过', tone: 'warning', icon: TriangleAlert },
  rejected: { label: '打回', tone: 'danger', icon: X },
}

export interface ReviewVerdictProps extends Omit<ComponentProps<'div'>, 'title' | 'children' | 'onSelect'> {
  verdict: Verdict
  /** Why, and what happens next. Required, a verdict alone leaves people guessing. */
  next: ReactNode
  /** Replaces the built-in wording. */
  label?: string
  /** One button at most, e.g. open the issue. */
  action?: ReactNode
}

export function ReviewVerdict({ verdict, next, label, action, ...props }: ReviewVerdictProps) {
  const { label: fallback, tone, icon: Icon } = verdicts[verdict]
  return (
    <Card {...props}>
      <div className="flex items-center gap-2.5 text-[length:var(--fu-text-title)] font-medium">
        <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', toneSurface[tone])}>
          <Icon aria-hidden className={cn('size-3', verdict === 'passed' && 'fu-draw')} strokeWidth={2.4} />
        </span>
        <span className="min-w-0 break-words">{label ?? fallback}</span>
      </div>
      <div className="mt-1.5 break-words text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">{next}</div>
      {action && <div className="mt-3">{action}</div>}
    </Card>
  )
}
