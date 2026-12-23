import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Tooltip } from '@/components/fastui/tooltip'
import { attrs, defineDoc } from '../doc'

function RerunDemo({ label, shortcut, side }: { label: string; shortcut: string; side: 'top' | 'right' | 'bottom' | 'left' }) {
  const [runs, setRuns] = useState(0)
  return (
    <div className="flex flex-col items-center gap-3 text-[13px]">
      <Tooltip label={label} shortcut={shortcut || undefined} side={side}>
        <Button size="icon" variant="secondary" aria-label={label} icon={<RotateCcw aria-hidden className="size-[18px]" />} onClick={() => setRuns(runs + 1)} />
      </Tooltip>
      <span role="status">{runs ? `已重新运行 ${runs} 次` : '把鼠标放上去，或用 Tab 选中它'}</span>
    </div>
  )
}

export default defineDoc({
  slug: 'tooltip',
  source: 'tooltip',
  summary: '告诉人这个图标是干嘛的，或者这个按钮为什么点不了。',
  controls: {
    label: { type: 'text', label: '文字', default: '重新运行' },
    shortcut: { type: 'text', label: '快捷键提示', default: 'R' },
    side: { type: 'select', label: '位置', default: 'top', options: [{ value: 'top', label: '上' }, { value: 'right', label: '右' }, { value: 'bottom', label: '下' }, { value: 'left', label: '左' }] },
  },
  render: (v) => <RerunDemo {...v} />,
  code: (v) => `import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Tooltip } from '@/components/fastui/tooltip'

export function RerunButton({ onRerun }: { onRerun: () => void }) {
  return (
    <Tooltip${attrs({ label: v.label || '重新运行', shortcut: v.shortcut, side: v.side }, { side: 'top' }, 4)}>
      <Button size="icon" variant="secondary"${attrs({ 'aria-label': v.label || '重新运行' })} icon={<RotateCcw aria-hidden className="size-[18px]" />} onClick={onRerun} />
    </Tooltip>
  )
}`,
  thumb: () => (
    <div className="flex flex-col items-center gap-2">
      <span className="rounded-[8px] bg-[var(--fu-ink)] px-3 py-[7px] text-[13px] leading-[18px] text-[var(--fu-bg)]">重新运行 <span className="opacity-80">R</span></span>
      <Button size="icon" variant="secondary" aria-label="重新运行" icon={<RotateCcw aria-hidden className="size-[18px]" />} />
    </div>
  ),
  examples: [{
    title: '按钮为什么点不了',
    note: '照常给按钮写 disabled。包上 Tooltip 后它还能被选中和悬停，但点了不会执行。触屏上点一下就能看到原因。',
    render: () => <Tooltip label="还有 1 项检查没通过，通过后才能合并"><Button disabled>合并</Button></Tooltip>,
    code: `import { Button } from '@/components/fastui/button'
import { Tooltip } from '@/components/fastui/tooltip'

export function MergeButton({ failedChecks, onMerge }: { failedChecks: number; onMerge: () => void }) {
  if (failedChecks === 0) return <Button onClick={onMerge}>合并</Button>
  return (
    <Tooltip label={\`还有 \${failedChecks} 项检查没通过，通过后才能合并\`}>
      <Button disabled>合并</Button>
    </Tooltip>
  )
}`,
  }],
  api: [{ component: 'Tooltip', props: [
    { name: 'label', type: 'ReactNode', description: '必填。一句话以内，不放链接和按钮。' },
    { name: 'shortcut', type: 'string', description: '只显示提示，按键要产品自己监听。' },
    { name: 'side', type: "'top' | 'right' | 'bottom' | 'left'", default: "'top'", description: '出现在哪边，放不下会自动换。' },
    { name: 'children', type: 'ReactElement', description: '必填。一个能被选中的元素，通常是按钮。disabled 的按钮会变成 aria-disabled，这样才能解释原因。' },
    { name: 'className', type: 'string', description: '加在提示框上。' },
  ] }],
  whenToUse: ['只有图标的按钮', '解释按钮为什么不可用'],
  whenNot: ['重要信息，触屏的人很可能看不到，直接写在页面上', '重复按钮上已经有的字', '里面要放链接或按钮'],
  keyboard: [{ keys: 'Tab', action: '选中按钮就显示' }, { keys: 'Esc', action: '收起提示' }],
  forAgents: ['图标按钮除了 Tooltip 还必须写 aria-label', '不要把完成任务必须知道的信息只放在这里', '解释不可用的按钮时直接给子按钮写 disabled，不要外面再包 span', 'children 只能是一个元素，而且要能接收 ref 和事件'],
})
