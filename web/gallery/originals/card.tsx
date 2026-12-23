import { Gauge, Rocket } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '@/components/affectui/avatar-clean'
import { Badge } from '@/components/affectui/badge-clean'
import { Button } from '@/components/affectui/button-clean'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/affectui/card-clean'
import { defineOriginal } from '../originals'

const modes = [
  { id: 'fast', title: '快速检查', description: '只看改动，约 2 分钟', icon: <Rocket /> },
  { id: 'full', title: '完整检查', description: '跑完所有测试，约 15 分钟', icon: <Gauge /> },
]

function Demo() {
  const [running, setRunning] = useState(true)
  const [mode, setMode] = useState('fast')
  return (
    <div className="flex w-[460px] max-w-full flex-col gap-4">
      <Card as="section">
        <CardHeader
          icon={<Avatar kind="agent" seed="review" working={running} aria-hidden />}
          title="审查智能体"
          description="读每个合并请求，指出风险并给出修改建议"
          action={running ? <Badge tone="info" live>运行中</Badge> : <Badge>已暂停</Badge>}
        />
        <CardContent>本周审查 42 个合并请求，发现 7 处问题，其中 5 处已修复。</CardContent>
        <CardFooter>
          {running ? '2 分钟前开始' : '刚刚暂停'}
          <Button size="sm" variant="secondary" style={{ marginInlineStart: 'auto' }} onClick={() => setRunning(!running)}>{running ? '暂停' : '继续'}</Button>
        </CardFooter>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        {modes.map((m) => (
          <Card key={m.id} interactive selected={mode === m.id}>
            <CardHeader
              titleAs="p"
              icon={m.icon}
              title={<button type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.title}</button>}
              description={m.description}
            />
          </Card>
        ))}
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'card',
  name: 'Card',
  title: '卡片',
  summary: '由标题、正文和底栏组成的白色卡片，整张可以点，选中后变成灰底。',
  render: () => <Demo />,
  code: `import { Button } from '@/components/affectui/button-clean'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/affectui/card-clean'

export function Example() {
  return (
    <Card style={{ width: 420, maxWidth: '100%' }}>
      <CardHeader title="审查智能体" description="读每个合并请求，指出风险并给出修改建议" />
      <CardContent>本周审查 42 个合并请求，发现 7 处问题。</CardContent>
      <CardFooter>
        2 分钟前开始
        <Button size="sm" variant="secondary" style={{ marginInlineStart: 'auto' }}>打开</Button>
      </CardFooter>
    </Card>
  )
}`,
})
