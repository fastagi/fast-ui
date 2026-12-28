'use client'

import { ClipboardCopy, Filter, Pin, Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/kit/button-clean'
import { IconButton } from '@/components/kit/icon-button-clean'
import { TextField } from '@/components/kit/text-field-clean'
import { Tooltip } from '@/components/kit/tooltip-clean'

const sides = [
  { side: 'top', label: '上方' },
  { side: 'right', label: '右侧' },
  { side: 'bottom', label: '下方' },
  { side: 'left', label: '左侧' },
] as const

export function TooltipExample() {
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState(false)
  const [query, setQuery] = useState('')
  const tasks = ['构建预览', '测试登录'].slice(0, filter ? 1 : 2).filter((task) => task.includes(query.trim()))
  const [search, setSearch] = useState(false)
  const [pinned, setPinned] = useState(false)
  const pinLabel = pinned ? '取消固定' : '固定任务'
  return (
    <div className="flex max-w-full flex-col items-center gap-6">
      <div className="flex gap-1">
        <Tooltip content="搜索任务">
          <IconButton icon={<Search />} label="搜索任务" title="" pressed={search} onClick={() => setSearch(!search)} />
        </Tooltip>
        <Tooltip content="筛选">
          <IconButton icon={<Filter />} label="筛选" title="" pressed={filter} onClick={() => { setFilter(!filter); setNotice(filter ? '显示所有任务' : '只显示运行中的任务') }} />
        </Tooltip>
        <Tooltip content={pinLabel}>
          <IconButton icon={<Pin />} label={pinLabel} title="" pressed={pinned} onClick={() => setPinned(!pinned)} />
        </Tooltip>
        <Tooltip content="复制运行记录">
          <IconButton icon={<ClipboardCopy />} label="复制运行记录" title="" onClick={async () => {
            try {
              await navigator.clipboard.writeText('运行记录 · 示例检查已完成')
              setNotice('已复制示例记录')
            } catch { setNotice('浏览器未允许复制') }
          }} />
        </Tooltip>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {sides.map(({ side, label }) => (
          <Tooltip key={side} side={side} content={`显示在${label}`} delay={150}>
            <Button variant="secondary" onClick={() => setNotice('提示方向 · ' + label)}>{label}</Button>
          </Tooltip>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Tooltip content="合并后会自动部署到预览环境，正式环境仍然需要你确认。" align="start" delay={150}>
          <Button onClick={() => setNotice('示例改动已合并到预览环境')}>合并改动</Button>
        </Tooltip>
        <Tooltip content="不会显示" disabled>
          <Button variant="ghost" onClick={() => setNotice('此按钮已关闭悬停提示')}>没有提示</Button>
        </Tooltip>
      </div>
      {search && <div className="grid w-full max-w-[260px] gap-2">
        <TextField autoFocus aria-label="查找示例任务" placeholder="查找示例任务" value={query} onChange={(event) => setQuery(event.target.value)} />
        <p className="text-center text-sm">{tasks.join(' · ') || '没有匹配的任务'}</p>
      </div>}
      <p role="status" className="min-h-5 text-sm">{notice}</p>
    </div>
  )
}
