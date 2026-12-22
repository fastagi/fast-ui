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
    <div className={cn('flex w-full flex-col items-center px-5 py-6 text-center text-[var(--fu-ink)]', className)} {...props}>
      {icon && <span aria-hidden className="mb-2 text-[var(--fu-ink-2)] [&>svg]:size-6">{icon}</span>}
      <p className="m-0 max-w-full break-words text-[15px] font-semibold leading-[22px]">{title}</p>
      {description && <p className="m-0 mt-0.5 max-w-[36em] break-words text-[13px] leading-5 text-[var(--fu-ink-2)]">{description}</p>}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  )
}
