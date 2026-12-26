import { useEffect, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { addCommand, installCommand, managers, type Manager } from '../site'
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

interface Item { name: string; dependencies?: string[]; registryDependencies?: string[]; files: { path: string; content: string }[] }
const load = (name: string) => fetch(`/r/${name}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Item> })
const nameOf = (url: string) => url.split('/').at(-1)!.replace(/\.json$/, '')

const tab = 'h-6 cursor-pointer rounded-[6px] px-2 text-[12px] text-[var(--fu-ink-3)] transition-colors hover:text-[var(--fu-ink)] pointer-coarse:h-11 pointer-coarse:px-3'
const on = 'bg-[var(--fu-soft)] text-[var(--fu-ink)]'
const line = 'flex items-center gap-2 py-1 pl-3.5 pr-1.5'
const mono = 'min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1 font-[family-name:var(--fu-mono)] text-[12px] [scrollbar-width:none]'

/** Every file the component needs, each with its own copy button, for projects that do not use the shadcn CLI. */
function Manual({ item, manager }: { item: string; manager: Manager }) {
  const [data, setData] = useState<Item | 'failed'>()
  const [needs, setNeeds] = useState<Item[]>([])
  useEffect(() => {
    let live = true
    setData(undefined)
    // Follow what each file needs in turn, so nothing is missing after the last copy.
    const seen = new Map<string, Promise<Item>>()
    const walk = (name: string): Promise<unknown> => {
      if (seen.has(name)) return Promise.resolve()
      const one = load(name)
      seen.set(name, one)
      return one.then((d) => Promise.all((d.registryDependencies ?? []).map((url) => walk(nameOf(url)))))
    }
    walk(item)
      .then(() => Promise.all(seen.values()))
      .then(([first, ...rest]) => { if (live) { setNeeds(rest); setData(first) } })
      .catch(() => live && setData('failed'))
    return () => { live = false }
  }, [item])
  if (!data) return <p className="px-3.5 py-3 text-[12px] text-[var(--fu-ink-3)]">正在读取文件清单</p>
  if (data === 'failed') return <p role="alert" className="px-3.5 py-3 text-[12px] text-[var(--fu-danger-fg)]">文件清单没读到，刷新页面再试，或者先用上面的命令安装。</p>
  const packages = [...new Set([data, ...needs].flatMap((one) => one.dependencies ?? []))]
  const command = packages.length ? addCommand(packages, manager) : undefined
  const files = [data, ...needs].flatMap((one) => one.files).filter((file, i, all) => all.findIndex((other) => other.path === file.path) === i)
  return (
    <ol className="m-0 flex list-none flex-col gap-3 px-3.5 pb-3.5 pt-2 text-[12px] leading-5 text-[var(--fu-ink-2)]">
      {command && (
        <li>
          1. 装依赖
          <div className={cn(line, 'mt-1 rounded-[8px] bg-[var(--fu-side)] pl-2.5')}><code tabIndex={0} className={mono}>{command}</code><CopyButton text={command} size="icon" variant="ghost" label="复制依赖安装命令" /></div>
        </li>
      )}
      <li>
        {command ? 2 : 1}. 把下面 {files.length} 个文件放到项目里同样的位置
        <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
          {files.map((file) => (
            <li key={file.path} className={cn(line, 'rounded-[8px] bg-[var(--fu-side)] pl-2.5')}><code tabIndex={0} className={mono}>{file.path}</code><CopyButton text={file.content} size="icon" variant="ghost" label={`复制 ${file.path}`} /></li>
          ))}
        </ul>
      </li>
      <li>{command ? 3 : 2}. 在全局样式里引入一次 <code className="font-[family-name:var(--fu-mono)]">styles/fastui.css</code>。组件用到 <code className="font-[family-name:var(--fu-mono)]">@/lib/utils</code> 里的 <code className="font-[family-name:var(--fu-mono)]">cn</code>，用 shadcn 建的项目已经有了。</li>
    </ol>
  )
}

/** Install command with the reader's own package manager, remembered across pages. */
export function Install({ item }: { item: string }) {
  const manager = useManager()
  const [manual, setManual] = useState(false)
  const command = installCommand(item, manager)
  return (
    <div className="w-full max-w-[620px] overflow-hidden rounded-[10px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]">
      <div className="flex items-center gap-0.5 px-1.5 pt-1.5">
        <div role="group" aria-label="包管理器" className="flex gap-0.5">
          {managers.map((name) => (
            <button key={name} type="button" aria-pressed={manager === name} onClick={() => choose(name)} className={cn(tab, manager === name && on)}>{name}</button>
          ))}
        </div>
        <div role="group" aria-label="安装方式" className="ml-auto flex gap-0.5">
          <button type="button" aria-pressed={manual} onClick={() => setManual(!manual)} className={cn(tab, manual && on)}>手动安装</button>
        </div>
      </div>
      {manual ? <Manual item={item} manager={manager} /> : (
        <div className={line}>
          <code tabIndex={0} className={mono}><span aria-hidden className="select-none text-[var(--fu-ink-3)]">$ </span>{command}</code>
          <CopyButton text={command} size="icon" variant="ghost" label="复制安装命令" />
        </div>
      )}
    </div>
  )
}
