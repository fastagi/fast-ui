'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { TextField } from '@/components/kit/text-field-clean'
import { Button } from '@/components/kit/button-clean'
import { Kbd } from '@/components/kit/kbd-clean'

export const shortcuts: [string, string[]][] = [
  ['打开命令面板', ['mod', 'K']],
  ['运行任务', ['mod', 'enter']],
  ['批准改动', ['mod', 'shift', 'A']],
  ['上一个文件', ['alt', 'up']],
  ['停止运行', ['esc']],
]

export function KbdExample() {
  const [runs, setRuns] = useState(0)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLButtonElement>(null)
  function show() {
    setOpen(true)
    setQuery('')
  }
  function handleKey(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing || event.repeat) return
    const mod = event.metaKey || event.ctrlKey
    if (mod && event.key.toLowerCase() === 'k') show()
    else if (mod && event.key === 'Enter') setRuns((n) => n + 1)
    else if (open && event.key === 'Escape') {
      setOpen(false)
      search.current?.focus()
    } else return
    event.preventDefault()
    event.stopPropagation()
  }
  return (
    <div onKeyDown={handleKey} className="flex w-[340px] max-w-full flex-col items-center gap-5 text-[13px] leading-5">
      {open && <TextField autoFocus aria-label="搜索快捷键" value={query} onChange={(event) => setQuery(event.target.value)} />}
      <div className="grid w-full gap-2">
        {open && !shortcuts.some(([label]) => label.includes(query.trim())) && <p>没有匹配的快捷键</p>}
        {shortcuts.filter(([label]) => !open || label.includes(query.trim())).map(([label, keys]) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <span>{label}</span>
            <span className="flex gap-3">
              <Kbd size="md" platform="mac" keys={keys} />
              <Kbd size="md" platform="other" keys={keys} />
            </span>
          </div>
        ))}
      </div>
      <p className="m-0">聚焦示例后试试下方快捷键，按 <Kbd keys="esc" /> 退出搜索</p>
      <div className="flex gap-2">
        <Button onClick={() => setRuns((n) => n + 1)}>运行 <Kbd keys={['mod', 'enter']} /></Button>
        <Button ref={search} variant="secondary" aria-expanded={open} onClick={() => open ? setOpen(false) : show()}>搜索 <Kbd keys={['mod', 'K']} /></Button>
      </div>
      <p role="status" className="min-h-5">{runs > 0 && '已模拟运行 ' + runs + ' 次'}</p>
    </div>
  )
}
