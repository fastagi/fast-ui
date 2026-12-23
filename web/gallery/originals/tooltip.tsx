import { Filter, Pin, Search, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { IconButton } from '@/components/affectui/icon-button-clean'
import { Tooltip } from '@/components/affectui/tooltip-clean'
import { defineOriginal } from '../originals'

const sides = [
  { side: 'top', label: '上方' },
  { side: 'right', label: '右侧' },
  { side: 'bottom', label: '下方' },
  { side: 'left', label: '左侧' },
] as const

function Demo() {
  const [pinned, setPinned] = useState(false)
  const pinLabel = pinned ? '取消固定' : '固定任务'
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-1">
        <Tooltip content="搜索任务" shortcut="⌘K">
          <IconButton icon={<Search />} label="搜索任务" title="" />
        </Tooltip>
        <Tooltip content="筛选" shortcut="F">
          <IconButton icon={<Filter />} label="筛选" title="" />
        </Tooltip>
        <Tooltip content={pinLabel}>
          <IconButton icon={<Pin />} label={pinLabel} title="" pressed={pinned} onClick={() => setPinned(!pinned)} />
        </Tooltip>
        <Tooltip content="分享运行记录" shortcut="⇧⌘S">
          <IconButton icon={<Share2 />} label="分享运行记录" title="" />
        </Tooltip>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {sides.map(({ side, label }) => (
          <Tooltip key={side} side={side} content={`显示在${label}`} delay={150}>
            <Button variant="secondary">{label}</Button>
          </Tooltip>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Tooltip content="合并后会自动部署到预览环境，正式环境仍然需要你确认。" align="start" delay={150}>
          <Button>合并改动</Button>
        </Tooltip>
        <Tooltip content="不会显示" disabled>
          <Button variant="ghost">没有提示</Button>
        </Tooltip>
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'tooltip',
  name: 'Tooltip',
  title: '文字提示',
  summary: '鼠标停留或键盘聚焦时，在控件旁边显示一小段说明，可以附上快捷键。',
  render: () => <Demo />,
  code: `import { Search } from 'lucide-react'
import { Tooltip } from '@/components/affectui/tooltip-clean'

export function Example() {
  return (
    <Tooltip content="搜索任务" shortcut="⌘K" side="bottom">
      <button type="button" aria-label="搜索任务">
        <Search size={16} />
      </button>
    </Tooltip>
  )
}`,
})
