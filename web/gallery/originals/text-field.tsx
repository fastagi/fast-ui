import { Search } from 'lucide-react'
import { useState } from 'react'
import { TextField } from '@/components/affectui/text-field-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [name, setName] = useState('代码审查助手')
  const [branch, setBranch] = useState('修复 登录页')
  const valid = /^[a-z0-9-]*$/.test(branch)
  return (
    <div className="grid w-[640px] max-w-full gap-x-6 gap-y-5 sm:grid-cols-2">
      <TextField label="智能体名称" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} counter clearable />
      <TextField
        label="分支名称"
        prefix="agent/"
        value={branch}
        onChange={(e) => setBranch(e.target.value)}
        hint="可以使用小写字母、数字和短横线"
        error={valid ? undefined : '只能使用小写字母、数字和短横线'}
      />
      <TextField label="访问口令" type="password" autoComplete="off" defaultValue="sample-only" hint="点右侧图标查看内容" />
      <TextField label="预览地址" value="https://preview.example.com/task-128" readOnly copyable />
      <TextField label="单次运行上限" suffix="分钟" inputMode="numeric" defaultValue="30" />
      <TextField label="负责人" value="由系统分配" disabled readOnly />
      <TextField size="sm" type="search" aria-label="搜索任务" prefix={<Search size={16} />} placeholder="搜索任务" clearable />
      <TextField size="lg" aria-label="任务标题" placeholder="给任务起个标题" />
    </div>
  )
}

export default defineOriginal({
  slug: 'text-field',
  name: 'TextField',
  title: '单行输入框',
  summary: '通用的单行输入框，自带标签、提示、报错、前后缀、清空、显示密码、复制和字数。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { TextField } from '@/components/affectui/text-field-clean'

export function Example() {
  const [branch, setBranch] = useState('')
  const valid = /^[a-z0-9-]*$/.test(branch)

  return (
    <form style={{ display: 'grid', gap: 16, width: 360, maxWidth: '100%' }}>
      <TextField label="智能体名称" name="name" maxLength={20} counter clearable required />
      <TextField
        label="分支名称"
        prefix="agent/"
        value={branch}
        onChange={(e) => setBranch(e.target.value)}
        hint="可以使用小写字母、数字和短横线"
        error={valid ? undefined : '只能使用小写字母、数字和短横线'}
      />
      <TextField label="访问口令" type="password" name="secret" autoComplete="off" />
      <TextField label="预览地址" value="https://preview.example.com/task-128" readOnly copyable />
    </form>
  )
}`,
})
