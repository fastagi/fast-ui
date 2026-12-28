'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { SmartRecommendation, type Recommendation } from '@/components/kit/smart-recommendation-clean'

const options: Recommendation[] = [
  { id: 'gradual', label: '分批发布', reason: '这次改动涉及登录。先开放给 10% 的用户，观察半小时，没有异常再全部放开。', signal: 3 },
  { id: 'preview', label: '先发预览环境', reason: '评审人可以先试用一遍，但正式发布会推迟到明天。', signal: 2 },
  { id: 'all', label: '全部发布', reason: '最快上线。如果出现问题，会影响所有正在登录的用户。', signal: 1 },
]

export function SmartRecommendationExample() {
  const root = useRef<HTMLDivElement>(null)
  const [note, setNote] = useState('')
  useEffect(() => {
    if (!note || document.activeElement !== document.body) return
    const buttons = root.current?.querySelectorAll<HTMLButtonElement>('footer button')
    buttons?.item(buttons.length - 1)?.focus()
  }, [note])
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const menu = event.currentTarget.querySelector('[role="menu"]')
    if (!menu) return
    const trigger = event.currentTarget.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')
    const options = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'))
    const at = options.findIndex((option) => option === event.target)
    if (!options.length || (at < 0 && trigger !== event.target)) return
    if (event.key === 'Escape') return trigger?.focus()
    const first = event.key === 'Home'
    const last = event.key === 'End'
    if (!first && !last && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const next = first ? 0 : last ? options.length - 1 : event.key === 'ArrowDown' ? at + 1 : Math.max(0, at) - 1
    options[(next + options.length) % options.length].focus()
  }
  return (
    <div ref={root} className="flex w-[440px] max-w-full flex-col items-center gap-2" onKeyDown={move}
      onClick={(event) => {
        if ((event.target as Element).closest('[role="menuitemradio"]')) {
          root.current?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')?.focus()
          setNote('')
        }
      }}>
      <SmartRecommendation title="推荐的发布方式" options={options}
        onAccept={(option) => setNote('已选择 · ' + option.label)}
        onUndo={(option) => setNote('已撤销 · ' + option.label)} />
      <p className="min-h-5 text-sm" role="status">{note}</p>
    </div>
  )
}
