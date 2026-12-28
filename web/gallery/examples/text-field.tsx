'use client'

import { Search } from 'lucide-react'
import { useState } from 'react'
import { TextField } from '@/components/kit/text-field-clean'

export function TextFieldExample() {
  const [name, setName] = useState('代码审查助手')
  const [branch, setBranch] = useState('修复 登录页')
  const valid = /^[a-z0-9-]+$/.test(branch)
  return (
    <div className="grid w-[640px] max-w-full gap-x-6 gap-y-5 sm:grid-cols-2">
      <TextField label="智能体名称" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} counter clearable />
      <TextField
        label="分支名称"
        prefix="agent/"
        value={branch}
        onChange={(e) => setBranch(e.target.value)}
        hint="可以使用小写字母、数字和短横线"
        error={!branch ? '请填写分支名称' : valid ? undefined : '只能使用小写字母、数字和短横线'}
      />
      <div data-snapshot-omit><TextField label="访问口令" type="password" autoComplete="off" defaultValue="sample-only" hint="点右侧图标查看内容" /></div>
      <TextField label="预览地址" value="https://preview.example.com/task-128" readOnly copyable />
      <TextField label="单次运行上限" suffix="分钟" inputMode="numeric" defaultValue="30" />
      <TextField label="负责人" value="由系统分配" disabled readOnly />
      <TextField size="sm" type="search" aria-label="搜索任务" prefix={<Search size={16} />} placeholder="搜索任务" clearable />
      <TextField size="lg" aria-label="任务标题" placeholder="给任务起个标题" />
    </div>
  )
}
