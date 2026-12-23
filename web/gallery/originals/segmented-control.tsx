import { Columns3, LayoutGrid, List, Rows3 } from 'lucide-react'
import { useId, useState } from 'react'
import { SegmentedControl } from '@/components/affectui/segmented-control-clean'
import { defineOriginal } from '../originals'

const panels = {
  changes: '改动了 4 个文件，新增 62 行，删除 18 行。',
  checks: '7 项检查都已通过，用时 1 分 12 秒。',
  comments: '还有 3 条评审意见等待处理。',
}
type Panel = keyof typeof panels

function Demo() {
  const id = useId()
  const [panel, setPanel] = useState<Panel>('changes')
  return (
    <div className="flex w-[440px] max-w-full flex-col items-center gap-6">
      <SegmentedControl
        aria-label="任务状态"
        options={[
          { value: 'all', label: '全部' },
          { value: 'running', label: '运行中', count: 4 },
          { value: 'review', label: '待评审', count: 12 },
          { value: 'done', label: '已完成' },
        ]}
      />
      <SegmentedControl
        aria-label="任务视图"
        variant="tray"
        options={[
          { value: 'list', label: '列表', icon: <List /> },
          { value: 'board', label: '看板', icon: <Columns3 /> },
          { value: 'grid', label: '卡片', icon: <LayoutGrid /> },
        ]}
      />
      <div className="w-full">
        <SegmentedControl<Panel>
          aria-label="评审内容"
          variant="underline"
          kind="tabs"
          value={panel}
          onChange={setPanel}
          options={[
            { value: 'changes', label: '改动', controls: `${id}-panel` },
            { value: 'checks', label: '检查', controls: `${id}-panel` },
            { value: 'comments', label: '意见', count: 3, controls: `${id}-panel` },
          ]}
        />
        <p id={`${id}-panel`} role="tabpanel" className="pt-3 text-[13px] leading-5 text-[var(--fu-ink-2)]">{panels[panel]}</p>
      </div>
      <SegmentedControl
        aria-label="执行方式"
        variant="tray"
        size="lg"
        fullWidth
        defaultValue="auto"
        options={[
          { value: 'ask', label: '每步确认' },
          { value: 'auto', label: '自动执行', badge: '推荐' },
          { value: 'night', label: '夜间执行', disabled: true },
        ]}
      />
      <div className="flex items-center gap-4">
        <SegmentedControl
          aria-label="行距"
          size="sm"
          variant="tray"
          options={[
            { value: 'loose', icon: <Rows3 />, ariaLabel: '宽松' },
            { value: 'tight', icon: <List />, ariaLabel: '紧凑' },
          ]}
        />
        <SegmentedControl aria-label="环境，不可用" size="sm" disabled options={[{ value: 'preview', label: '预览' }, { value: 'production', label: '正式' }]} />
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'segmented-control',
  name: 'SegmentedControl',
  title: '分段切换',
  summary: '在几个选项之间切换，选中的底色会滑过去，也可以直接拖动，支持图标和数量。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { SegmentedControl } from '@/components/affectui/segmented-control-clean'

export function Example() {
  const [status, setStatus] = useState('all')
  return (
    <SegmentedControl
      aria-label="任务状态"
      variant="tray"
      value={status}
      onChange={setStatus}
      options={[
        { value: 'all', label: '全部' },
        { value: 'running', label: '运行中', count: 4 },
        { value: 'review', label: '待评审', count: 12 },
        { value: 'done', label: '已完成' },
      ]}
    />
  )
}`,
})
