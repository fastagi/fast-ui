import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  icon?: ReactNode
  title: ReactNode
  /** Say what will show up here and what makes it appear. */
  description?: ReactNode
  /** One action at most. */
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action, className, ...props }: EmptyStateProps) {
  return (
    <div className={cn('flex w-full flex-col items-center px-6 py-10 text-center text-[var(--fu-ink)]', className)} {...props}>
      {icon && <span aria-hidden className="mb-3.5 grid size-10 place-items-center rounded-[11px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow-card)] text-[var(--fu-ink-2)] [&>svg]:size-[18px]">{icon}</span>}
      <p className="m-0 max-w-full break-words text-[13px] font-medium leading-5">{title}</p>
      {description && <p className="m-0 mt-0.5 max-w-[430px] break-words text-[12px] leading-5 text-[var(--fu-ink-2)]">{description}</p>}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  )
}
