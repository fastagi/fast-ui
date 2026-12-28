'use client'

import { useRef, useState } from 'react'
import { FilterMenu, type FilterGroup, type FilterValue } from '@/components/kit/filter-menu-clean'

const groups: FilterGroup[] = [
  {
    id: 'status',
    label: '状态',
    options: [
      { id: 'running', label: '运行中', color: '#3b82f6' },
      { id: 'review', label: '等待审查', color: '#f59e0b' },
      { id: 'done', label: '已完成', color: '#22c55e' },
      { id: 'failed', label: '失败', color: '#ef4444' },
    ],
  },
  {
    id: 'agent',
    label: '智能体',
    options: [
      { id: 'code', label: '编码助手' },
      { id: 'review', label: '审查助手' },
      { id: 'release', label: '发布助手' },
    ],
  },
  {
    id: 'size',
    label: '改动大小',
    chipPrefix: '改动：',
    options: [
      { id: 's', label: '50 行以内' },
      { id: 'm', label: '50 到 300 行' },
      { id: 'l', label: '300 行以上' },
    ],
  },
  {
    id: 'env',
    label: '部署环境',
    options: [
      { id: 'preview', label: '预览环境' },
      { id: 'staging', label: '预发环境' },
      { id: 'production', label: '生产环境' },
    ],
  },
]

export function FilterMenuExample() {
  const [value, setValue] = useState<FilterValue>({ status: ['running', 'review'], size: ['s'] })
  const root = useRef<HTMLDivElement>(null)
  function change(next: FilterValue) {
    if (!Object.values(next).some((ids) => ids.length) && !document.activeElement?.closest('[role="checkbox"]')) {
      root.current?.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus()
    }
    setValue(next)
  }
  return (
    <div ref={root} className="w-[400px] max-w-full">
      <FilterMenu title="筛选任务" groups={groups} value={value} onChange={change} />
    </div>
  )
}
