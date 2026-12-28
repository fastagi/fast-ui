'use client'

import { Lightbulb } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/kit/button-clean'
import { Kbd, TipsPanel, type Tip } from '@/components/kit/tips-panel-clean'

const tips: Tip[] = [
  { id: 'repo', title: '连接代码仓库', description: '智能体读到代码后，才能给出可用的修改。', action: '连接', doneLabel: '已连接', primary: true },
  { id: 'search', title: '快速查找', description: <>按 <Kbd>⌘K</Kbd> 跳到任意任务或文件。</>, action: '试一试', doneLabel: '已试过' },
  { id: 'rules', title: '写下项目约定', description: '代码风格和禁止改动的目录，只需要说明一次。', action: '添加约定', doneLabel: '已添加' },
  { id: 'review', title: '部署前先审查', description: '每次部署都等你确认后再继续。', action: '开启', doneLabel: '已开启' },
  { id: 'schedule', title: '定时运行', description: '让依赖检查每天早上自动完成。', action: '设置时间', doneLabel: '已设置' },
  { id: 'notify', title: '接收通知', description: '任务完成或需要你处理时提醒你。', action: '允许通知', doneLabel: '已允许' },
]

export function TipsPanelExample() {
  const [open, setOpen] = useState(true)
  const panel = useRef<HTMLDivElement>(null)
  const reopening = useRef(false)
  useEffect(() => {
    if (!reopening.current || !open) return
    reopening.current = false
    panel.current?.querySelector<HTMLButtonElement>('button')?.focus()
  }, [open])
  const [completed, setCompleted] = useState(0)
  useEffect(() => {
    if (completed && document.activeElement === document.body) panel.current?.querySelector<HTMLButtonElement>('button')?.focus()
  }, [completed])
  return <>
    {!open && <Button autoFocus variant="secondary" icon={<Lightbulb />} onClick={() => { reopening.current = true; setOpen(true) }}>查看使用提示</Button>}
    <div ref={panel} hidden={!open} className="w-[680px] max-w-full">
      <TipsPanel title="使用提示" tips={tips.map((tip) => ({ ...tip, onAction: () => setCompleted((count) => count + 1) }))} closeLabel="关闭" onClose={() => setOpen(false)} />
    </div>
  </>
}
