import { Bold, Code, FileDiff, FolderTree, Italic, List, Strikethrough, Terminal } from 'lucide-react'
import { useState } from 'react'
import { ToggleGroup } from '@/components/affectui/toggle-group-clean'
import { defineOriginal } from '../originals'

type Group = 'agent' | 'repo' | 'day'

function Demo() {
  const [status, setStatus] = useState(['running', 'review'])
  const [group, setGroup] = useState<Group | null>('agent')
  return (
    <div className="flex max-w-full flex-col items-center gap-5">
      <ToggleGroup
        aria-label="按状态筛选任务"
        value={status}
        onChange={setStatus}
        items={[
          { value: 'running', label: '运行中' },
          { value: 'review', label: '等待审查' },
          { value: 'done', label: '已完成' },
          { value: 'failed', label: '失败' },
          { value: 'archived', label: '已归档', disabled: true },
        ]}
      />
      <ToggleGroup
        type="single"
        variant="tray"
        aria-label="分组方式"
        value={group}
        onChange={setGroup}
        items={[
          { value: 'agent', label: '按智能体' },
          { value: 'repo', label: '按仓库' },
          { value: 'day', label: '按日期' },
        ]}
      />
      <div className="flex max-w-full flex-wrap items-center justify-center gap-4">
        <ToggleGroup
          variant="tray"
          aria-label="文字格式"
          defaultValue={['bold']}
          items={[
            { value: 'bold', icon: <Bold />, ariaLabel: '粗体' },
            { value: 'italic', icon: <Italic />, ariaLabel: '斜体' },
            { value: 'strike', icon: <Strikethrough />, ariaLabel: '删除线' },
            { value: 'code', icon: <Code />, ariaLabel: '代码' },
            { value: 'list', icon: <List />, ariaLabel: '列表' },
          ]}
        />
        <ToggleGroup
          size="lg"
          aria-label="显示的面板"
          defaultValue={['files', 'diff']}
          items={[
            { value: 'files', label: '文件', icon: <FolderTree /> },
            { value: 'diff', label: '改动', icon: <FileDiff /> },
            { value: 'terminal', label: '终端', icon: <Terminal /> },
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <ToggleGroup size="sm" type="single" aria-label="风险等级" defaultValue="low" items={[{ value: 'low', label: '低风险' }, { value: 'high', label: '高风险' }]} />
        <ToggleGroup size="sm" disabled aria-label="运行环境" defaultValue={['preview']} items={[{ value: 'preview', label: '预览环境' }, { value: 'production', label: '生产环境' }]} />
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'toggle-group',
  name: 'ToggleGroup',
  title: '切换按钮组',
  summary: '一排可以按下的按钮，能同时选中多个，也能只选一个并再次点击取消。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { ToggleGroup } from '@/components/affectui/toggle-group-clean'

export function Example() {
  const [status, setStatus] = useState(['running', 'review'])
  const [group, setGroup] = useState<string | null>('agent')

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ToggleGroup
        aria-label="按状态筛选任务"
        value={status}
        onChange={setStatus}
        items={[
          { value: 'running', label: '运行中' },
          { value: 'review', label: '等待审查' },
          { value: 'done', label: '已完成' },
          { value: 'failed', label: '失败' },
        ]}
      />
      <ToggleGroup
        type="single"
        variant="tray"
        aria-label="分组方式"
        value={group}
        onChange={setGroup}
        items={[
          { value: 'agent', label: '按智能体' },
          { value: 'repo', label: '按仓库' },
          { value: 'day', label: '按日期' },
        ]}
      />
    </div>
  )
}`,
})
