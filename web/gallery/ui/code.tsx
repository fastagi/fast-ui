import { useEffect, useState } from 'react'
import { FileCode2 } from 'lucide-react'
import { highlight } from 'sugar-high'
import { cn } from '@/lib/utils'
import { CopyButton } from './copy'

export function Code({ code, file, wrap, className }: { code: string; file?: string; wrap?: boolean; className?: string }) {
  return (
    <div className={cn('flex min-h-0 flex-col overflow-hidden fu-in rounded-[14px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]', className)}>
      <div className="flex shrink-0 items-center gap-2 border-b border-[var(--fu-line)] py-1.5 pl-5 pr-3">
        <FileCode2 aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-3)]" />
        <span className="truncate font-[family-name:var(--fu-mono)] text-[12px] text-[var(--fu-ink-3)]">{file}</span>
        <CopyButton text={code} variant="ghost" className="ml-auto" />
      </div>
      <pre tabIndex={0} className={cn('m-0 min-h-0 flex-1 overflow-auto bg-[var(--fu-bg)] p-4 font-[family-name:var(--fu-mono)] text-[12px] leading-5 [tab-size:2]', wrap && 'whitespace-pre-wrap [overflow-wrap:anywhere]')}>
        {/* Prose stays plain. sugar-high escapes its input; the input is our own source. */}
        {file?.endsWith('.md') ? <code>{code}</code> : <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />}
      </pre>
    </div>
  )
}

/** Source that is fetched when its tab opens. */
export function LazyCode({ load, file, className }: { load: () => Promise<string>; file: string; className?: string }) {
  const [code, setCode] = useState<string>()
  useEffect(() => { void load().then(setCode) }, [file])
  return code === undefined ? <div aria-busy className={cn('rounded-[14px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]', className)} /> : <Code code={code} file={file} className={className} />
}
