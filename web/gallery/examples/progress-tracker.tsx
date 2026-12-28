'use client'

import { Bell, GitBranch, Play, Rocket, UserPlus } from 'lucide-react'
import { ProgressTracker, type ProgressStep } from '@/components/kit/progress-tracker-clean'

const steps: ProgressStep[] = [
  { id: 'repo', label: '连接代码仓库', done: true, icon: <GitBranch /> },
  { id: 'notify', label: '打开任务完成通知', icon: <Bell /> },
  { id: 'task', label: '让智能体修复第一个问题', icon: <Play /> },
  { id: 'reviewer', label: '邀请同事参与评审', icon: <UserPlus /> },
  { id: 'deploy', label: '发布到预览环境', icon: <Rocket /> },
]

export function ProgressTrackerExample() {
  return (
    <div className="flex w-[340px] max-w-full justify-center">
      <ProgressTracker title="开始使用" steps={steps} autoPlay />
    </div>
  )
}
