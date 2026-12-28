'use client'

import { Bot, Folder } from 'lucide-react'
import { useRef, useState } from 'react'
import { Breadcrumb } from '@/components/kit/breadcrumb-clean'
import { Button } from '@/components/kit/button-clean'

const folders = ['代码仓库', '网页端', '源代码', '组件', '表单', '日期选择']

export function BreadcrumbExample() {
  const runs = useRef<HTMLElement>(null)
  const files = useRef<HTMLElement>(null)
  const tasks = useRef<HTMLElement>(null)
  const [taskDepth, setTaskDepth] = useState(3)
  const task = ['平台组', '把历史订单数据迁移到新的存储并校验每一条记录', '第二批迁移']
  const [run, setRun] = useState(4)
  const [depth, setDepth] = useState(folders.length)
  const trail = ['智能体', '审查智能体', '运行记录', '检查登录接口的改动']
  return (
    <div className="flex w-[460px] max-w-full flex-col gap-6">
      <Breadcrumb
        ref={runs}
        tabIndex={-1}
        aria-label="运行记录的位置"
        items={trail.slice(0, run).map((label, i) => ({ label, icon: i === 0 ? <Bot /> : undefined, onClick: () => { runs.current?.focus(); setRun(i + 1) } }))}
      />
      <Breadcrumb
        ref={files}
        tabIndex={-1}
        aria-label="文件位置"
        separator="chevron"
        items={folders.slice(0, depth).map((label, i) => ({ label, icon: i === 0 ? <Folder /> : undefined, onClick: () => { files.current?.focus(); setDepth(i + 1) } }))}
      />
      <Breadcrumb
        ref={tasks}
        tabIndex={-1}
        aria-label="任务位置"
        separator="chevron"
        maxItems={3}
        items={task.slice(0, taskDepth).map((label, i) => ({ label, onClick: () => { tasks.current?.focus(); setTaskDepth(i + 1) } }))}
      />
      <Button
        className="self-start"
        size="sm"
        variant="secondary"
        disabled={taskDepth === 3 && run === trail.length && depth === folders.length}
        onClick={() => { runs.current?.focus(); setTaskDepth(3); setRun(trail.length); setDepth(folders.length) }}
      >
        回到最里层
      </Button>
    </div>
  )
}
