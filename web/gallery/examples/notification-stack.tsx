'use client'

import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/kit/button-clean'
import { NotificationStack, type Notice } from '@/components/kit/notification-stack-clean'

const notices: Notice[] = [
  { id: 'maintenance', badge: '维护', title: '周日凌晨暂停部署', text: '02:00 到 03:00 升级构建集群，期间的部署会排队，结束后自动继续。', action: { label: '查看安排' }, pattern: 'grid' },
  { id: 'review', badge: '新功能', title: '审查助手可以直接提交修复', text: '发现小问题时，它会附上改好的代码，你点一下就能合进分支。', action: { label: '查看示例' }, pattern: 'orbit' },
  { id: 'budget', badge: '用量', title: '本月预算已用 80%', text: '按现在的速度，大约 5 天后用完。用完后新任务会先等你确认。', action: { label: '查看预算' }, pattern: 'rays' },
]

export function NotificationStackExample() {
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const [left, setLeft] = useState(notices.length)
  const [details, setDetails] = useState('')
  const more: Record<string, string> = {
    maintenance: '维护安排 · 周日 02:00 暂停，03:00 自动恢复队列。',
    review: '审查示例 · 附上缺失的表单校验和对应测试，等待评审人确认。',
    budget: '本月用量 · 已用 800 元，剩余 200 元。',
  }
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    root.current?.querySelector<HTMLButtonElement>('button:not([inert] *)')?.focus()
  }, [left])
  return (
    <div ref={root} className="grid min-h-[210px] w-[380px] max-w-full content-center justify-items-center">
      <NotificationStack key={round} notices={notices.map((notice) => ({
        ...notice,
        action: notice.action && { ...notice.action, onClick: () => setDetails(more[notice.id]) },
      }))} onDismiss={() => { moved.current = true; setDetails(''); setLeft((n) => n - 1) }} />
      <p role="status" className="mt-2 min-h-5 text-sm">{details}</p>
      {left === 0 && (
        <Button variant="secondary" icon={<RotateCcw />} onClick={() => { moved.current = true; setLeft(notices.length); setRound(round + 1) }}>重新显示通知</Button>
      )}
    </div>
  )
}
