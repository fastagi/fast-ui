import { Bell, GitBranch, Play, Rocket, UserPlus } from 'lucide-react'
import { ProgressTracker, type ProgressStep } from '@/components/affectui/progress-tracker-clean'
import { defineOriginal } from '../originals'

const steps: ProgressStep[] = [
  { id: 'repo', label: '连接代码仓库', done: true, icon: <GitBranch /> },
  { id: 'notify', label: '打开任务完成通知', icon: <Bell /> },
  { id: 'task', label: '让智能体修复第一个问题', icon: <Play /> },
  { id: 'reviewer', label: '邀请同事参与评审', icon: <UserPlus /> },
  { id: 'deploy', label: '发布到预览环境', icon: <Rocket /> },
]

export default defineOriginal({
  slug: 'progress-tracker',
  name: 'ProgressTracker',
  title: '步骤清单',
  summary: '带进度条的上手清单，勾选时会画出对勾，也可以自动演示，点一下就停。',
  render: () => (
    <div className="flex w-[340px] max-w-full justify-center">
      <ProgressTracker title="开始使用" steps={steps} autoPlay />
    </div>
  ),
  code: `import { ProgressTracker, type ProgressStep } from '@/components/affectui/progress-tracker-clean'

const steps: ProgressStep[] = [
  { id: 'repo', label: '连接代码仓库', done: true },
  { id: 'notify', label: '打开任务完成通知' },
  { id: 'task', label: '让智能体修复第一个问题' },
  { id: 'deploy', label: '发布到预览环境' },
]

export function Example() {
  return <ProgressTracker title="开始使用" steps={steps} onChange={(next) => console.log(next)} />
}`,
})
