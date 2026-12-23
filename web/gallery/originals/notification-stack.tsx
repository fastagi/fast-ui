import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { NotificationStack, type Notice } from '@/components/affectui/notification-stack-clean'
import { defineOriginal } from '../originals'

const notices: Notice[] = [
  { id: 'maintenance', badge: '维护', title: '周日凌晨暂停部署', text: '02:00 到 03:00 升级构建集群，期间的部署会排队，结束后自动继续。', action: { label: '查看安排', href: 'https://example.com/status', external: true }, pattern: 'grid' },
  { id: 'review', badge: '新功能', title: '审查助手可以直接提交修复', text: '发现小问题时，它会附上改好的代码，你点一下就能合进分支。', action: { label: '去试试' }, pattern: 'orbit' },
  { id: 'budget', badge: '用量', title: '本月预算已用 80%', text: '按现在的速度，大约 5 天后用完。用完后新任务会先等你确认。', action: { label: '调整预算' }, pattern: 'rays' },
]

function Demo() {
  const [left, setLeft] = useState(notices.length)
  const [round, setRound] = useState(0)
  return (
    <div className="grid min-h-[210px] w-[380px] max-w-full content-center justify-items-center">
      <NotificationStack key={round} notices={notices} onDismiss={() => setLeft((n) => n - 1)} />
      {left === 0 && (
        <Button variant="secondary" icon={<RotateCcw />} onClick={() => { setLeft(notices.length); setRound(round + 1) }}>重新显示通知</Button>
      )}
    </div>
  )
}

export default defineOriginal({
  slug: 'notification-stack',
  name: 'NotificationStack',
  title: '通知堆叠',
  summary: '几条通知叠在一起，关掉最前面的一条，下一条就会补上来。',
  render: () => <Demo />,
  code: `import { NotificationStack, type Notice } from '@/components/affectui/notification-stack-clean'

const notices: Notice[] = [
  {
    id: 'maintenance',
    badge: '维护',
    title: '周日凌晨暂停部署',
    text: '02:00 到 03:00 升级构建集群，期间的部署会排队，结束后自动继续。',
    action: { label: '查看安排', href: 'https://example.com/status', external: true },
    pattern: 'grid',
  },
  {
    id: 'budget',
    badge: '用量',
    title: '本月预算已用 80%',
    text: '按现在的速度，大约 5 天后用完。',
    action: { label: '调整预算', onClick: () => console.log('调整预算') },
    pattern: 'rays',
  },
]

export function Example() {
  return <NotificationStack notices={notices} onDismiss={(notice) => console.log(notice.id)} />
}`,
})
