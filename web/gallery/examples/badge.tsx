'use client'

import { Check, Clock, GitBranch, X } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/kit/badge-clean'
import { Button } from '@/components/kit/button-clean'

export function BadgeExample() {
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
