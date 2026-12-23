import { useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { installCommand, managers, type Manager } from '../site'
import { CopyButton } from './copy'

const key = 'fastui-manager'
const listeners = new Set<() => void>()
let current: Manager | undefined
const read = () => (current ??= managers.find((name) => name === localStorage.getItem(key)) ?? 'pnpm')
const choose = (next: Manager) => {
  current = next
  localStorage.setItem(key, next)
  listeners.forEach((listener) => listener())
}
export const useManager = () => useSyncExternalStore((fn) => (listeners.add(fn), () => listeners.delete(fn)), read, () => 'pnpm' as const)

/** Install command with the reader's own package manager, remembered across pages. */
export function Install({ item }: { item: string }) {
  const manager = useManager()
  const command = installCommand(item, manager)
  return (
    <div className="mt-4 w-full max-w-[620px] overflow-hidden rounded-[10px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]">
      <div role="group" aria-label="包管理器" className="flex gap-0.5 px-1.5 pt-1.5">
        {managers.map((name) => (
          <button key={name} type="button" aria-pressed={manager === name} onClick={() => choose(name)} className={cn('h-6 cursor-pointer rounded-[6px] px-2 text-[12px] text-[var(--fu-ink-3)] transition-colors hover:text-[var(--fu-ink)] pointer-coarse:h-11 pointer-coarse:px-3', manager === name && 'bg-[var(--fu-soft)] text-[var(--fu-on-soft)]')}>{name}</button>
        ))}
      </div>
      <div className="flex items-center gap-2 py-1 pl-3.5 pr-1.5">
        <code tabIndex={0} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1 font-[family-name:var(--fu-mono)] text-[12px] [scrollbar-width:none]"><span aria-hidden className="select-none text-[var(--fu-ink-3)]">$ </span>{command}</code>
        <CopyButton text={command} size="icon" variant="ghost" label="复制安装命令" />
      </div>
    </div>
  )
}
