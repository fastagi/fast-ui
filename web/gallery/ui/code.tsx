import { highlight } from 'sugar-high'
import { cn } from '@/lib/utils'
import { CopyButton } from './copy'

export function Code({ code, file, className }: { code: string; file?: string; className?: string }) {
  return (
    <div className={cn('flex min-h-0 flex-col overflow-hidden fu-in rounded-[14px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]', className)}>
      <div className="flex shrink-0 items-center gap-3 border-b border-[var(--fu-line)] py-1.5 pl-4 pr-1.5">
        <span className="truncate font-[family-name:var(--fu-mono)] text-[12px] text-[var(--fu-ink-3)]">{file}</span>
        <CopyButton text={code} variant="ghost" className="ml-auto" />
      </div>
      <pre tabIndex={0} className="m-0 min-h-0 flex-1 overflow-auto p-4 font-[family-name:var(--fu-mono)] text-[12px] leading-5 [tab-size:2]">
        {/* sugar-high escapes its input; the input is our own source. */}
        <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
      </pre>
    </div>
  )
}
