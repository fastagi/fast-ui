import { Check, Clock, GitBranch, X } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/affectui/badge-clean'
import { Button } from '@/components/affectui/button-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [count, setCount] = useState(97)
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-2">
        <Badge>排队中</Badge>
        <Badge tone="info">运行中</Badge>
        <Badge tone="success">已完成</Badge>
        <Badge tone="warning">等你确认</Badge>
        <Badge tone="danger">失败</Badge>
        <Badge tone="purple">测试版</Badge>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge size="md" tone="info" live>正在部署</Badge>
        <Badge size="md" tone="danger" live>录制中</Badge>
        <Badge size="md" tone="warning" dot>等你确认</Badge>
        <Badge size="md" dot>草稿</Badge>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge size="md" tone="success" icon={<Check />}>检查通过</Badge>
        <Badge size="md" tone="danger" icon={<X />}>构建失败</Badge>
        <Badge size="md" icon={<Clock />}>12 分钟</Badge>
        <Badge size="md" tone="purple" icon={<GitBranch />}>预览环境</Badge>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge count={3} aria-label="3 个草稿" />
        <Badge tone="info" count={12} aria-label="12 个运行中" />
        <Badge size="md" tone="danger" count={count} aria-label={`${count} 条未读`} />
        <Button size="sm" variant="secondary" onClick={() => setCount(count > 99 ? 97 : count + 1)}>{count > 99 ? '重新计数' : '加一条'}</Button>
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'badge',
  name: 'Badge',
  title: '徽标',
  summary: '用一两个字和一种浅色说明状态，可以带圆点、图标或数量，进行中的圆点会轻轻跳动。',
  render: () => <Demo />,
  code: `import { Badge } from '@/components/affectui/badge-clean'

const status = {
  running: <Badge tone="info" live>运行中</Badge>,
  waiting: <Badge tone="warning" dot>等你确认</Badge>,
  done: <Badge tone="success">已完成</Badge>,
  failed: <Badge tone="danger">失败</Badge>,
  queued: <Badge>排队中</Badge>,
}

const runs: { id: string; title: string; status: keyof typeof status }[] = [
  { id: '1', title: '升级登录接口', status: 'running' },
  { id: '2', title: '清理过期的功能开关', status: 'waiting' },
  { id: '3', title: '补齐支付模块测试', status: 'done' },
]

export function Example() {
  return (
    <div style={{ display: 'grid', gap: 12, width: 320 }}>
      {runs.map((run) => (
        <div key={run.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ flex: 1, minWidth: 0 }}>{run.title}</span>
          {status[run.status]}
        </div>
      ))}
    </div>
  )
}`,
})
