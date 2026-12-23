import { Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { Kbd, TipsPanel, type Tip } from '@/components/affectui/tips-panel-clean'
import { defineOriginal } from '../originals'

const tips: Tip[] = [
  { id: 'repo', title: '连接代码仓库', description: '智能体读到代码后，才能给出可用的修改。', action: '连接', doneLabel: '已连接', primary: true },
  { id: 'search', title: '快速查找', description: <>按 <Kbd>⌘K</Kbd> 跳到任意任务或文件。</>, action: '试一试', doneLabel: '已试过' },
  { id: 'rules', title: '写下项目约定', description: '代码风格和禁止改动的目录，只需要说明一次。', action: '添加约定', doneLabel: '已添加' },
  { id: 'review', title: '部署前先审查', description: '每次部署都等你确认后再继续。', action: '开启', doneLabel: '已开启' },
  { id: 'schedule', title: '定时运行', description: '让依赖检查每天早上自动完成。', action: '设置时间', doneLabel: '已设置' },
  { id: 'notify', title: '接收通知', description: '任务完成或需要你处理时提醒你。', action: '允许通知', doneLabel: '已允许' },
]

function Demo() {
  const [open, setOpen] = useState(true)
  if (!open) return <Button variant="secondary" icon={<Lightbulb />} onClick={() => setOpen(true)}>查看使用提示</Button>
  return (
    <div className="w-[680px] max-w-full">
      <TipsPanel title="使用提示" tips={tips} closeLabel="关闭" onClose={() => setOpen(false)} />
    </div>
  )
}

export default defineOriginal({
  slug: 'tips-panel',
  name: 'TipsPanel',
  title: '提示面板',
  summary: '把几条使用提示排成网格，每条带一个操作，做过的会变成完成状态。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Kbd, TipsPanel, type Tip } from '@/components/affectui/tips-panel-clean'

const tips: Tip[] = [
  { id: 'repo', title: '连接代码仓库', description: '智能体读到代码后，才能给出可用的修改。', action: '连接', doneLabel: '已连接', primary: true },
  { id: 'search', title: '快速查找', description: <>按 <Kbd>⌘K</Kbd> 跳到任意任务或文件。</>, action: '试一试', doneLabel: '已试过' },
  { id: 'review', title: '部署前先审查', description: '每次部署都等你确认后再继续。', action: '开启', doneLabel: '已开启' },
]

export function Example() {
  const [open, setOpen] = useState(true)
  if (!open) return null

  return <TipsPanel title="使用提示" tips={tips} closeLabel="关闭" onClose={() => setOpen(false)} />
}`,
})
