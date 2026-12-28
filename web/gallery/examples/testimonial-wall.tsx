'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { TestimonialWall } from '@/components/kit/testimonial-wall-clean'

export const zh = [
  { name: '设计 · 示例', quote: '希望能把按钮的禁用态和默认态放在一起看。' },
  { name: '测试 · 示例', quote: '请保留复现步骤和窄屏截图。' },
  { name: '开发 · 示例', quote: '能否在切换主题后复制当前的颜色值？' },
  { name: '产品 · 示例', quote: '我想先检查授权范围，再决定是否继续。' },
]
export const english = [
  { name: 'Design · Sample', quote: 'Can I compare default and disabled buttons side by side?' },
  { name: 'QA · Sample', quote: 'Please keep the steps to reproduce and the mobile screenshot.' },
  { name: 'Engineering · Sample', quote: 'Can I copy the current colors after switching themes?' },
  { name: 'Product · Sample', quote: 'I want to review the permissions before continuing.' },
]

export function Example({ en = false }: { en?: boolean } = {}) {
  const [still, setStill] = useState(false)
  const items = en ? english : zh
  const label = en ? 'Fictional feedback' : '虚构的需求反馈示例'
  return (
    <div className="flex w-full max-w-[720px] flex-col items-center gap-3">
      {still ? (
        <ul aria-label={label} className="grid gap-3 sm:grid-cols-2">
          {items.map(({ name, quote }) => <li key={name} className="rounded-xl border border-[var(--fu-line)] p-4 text-sm">
            <p>{quote}</p><p className="mt-2 text-xs text-[var(--fu-ink-2)]">{name}</p>
          </li>)}
        </ul>
      ) : <TestimonialWall label={label} items={items} columns={2} speed={16} className="[--ui-twc-height:clamp(280px,44dvh,412px)]" />}
      <Button variant="secondary" size="sm" aria-pressed={still} onClick={() => setStill(!still)}>
        {en ? 'Read as a list' : '列表阅读'}
      </Button>
    </div>
  )
}
