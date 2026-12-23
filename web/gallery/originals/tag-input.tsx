import { useState } from 'react'
import { TagInput } from '@/components/affectui/tag-input-clean'
import { defineOriginal } from '../originals'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function Demo() {
  const [emails, setEmails] = useState(['review@example.com', 'deploy@example.com'])
  const [labels, setLabels] = useState(['前端', '性能优化', '需要审查'])
  return (
    <div className="grid w-[420px] max-w-full gap-6">
      <TagInput
        label="邀请审查人"
        hint="可以一次粘贴多个邮箱"
        value={emails}
        onChange={setEmails}
        placeholder="name@example.com"
        avatar
        splitOnSpace
        max={6}
        normalize={(t) => t.trim().toLowerCase()}
        validate={(t) => EMAIL.test(t) || `“${t}”不是有效的邮箱地址`}
      />
      <TagInput label="任务标签" hint="按回车添加，重复的标签会闪一下" value={labels} onChange={setLabels} placeholder="添加标签" />
      <TagInput
        label="允许访问的目录"
        defaultValue={['src', 'tests']}
        placeholder="添加目录"
        validate={(t) => !t.startsWith('/') || '请填写相对路径，不要以 / 开头'}
      />
      <TagInput label="受保护的分支" hint="由管理员设置" defaultValue={['main', 'release']} disabled />
    </div>
  )
}

export default defineOriginal({
  slug: 'tag-input',
  name: 'TagInput',
  title: '标签输入框',
  summary: '在一个输入框里填写多个值，每个值变成一个小标签，支持批量粘贴和逐个校验。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { TagInput } from '@/components/affectui/tag-input-clean'

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/

export function Example() {
  const [emails, setEmails] = useState<string[]>(['review@example.com'])

  return (
    <div style={{ width: 420, maxWidth: '100%' }}>
      <TagInput
        label="邀请审查人"
        hint="可以一次粘贴多个邮箱"
        value={emails}
        onChange={setEmails}
        placeholder="name@example.com"
        avatar
        splitOnSpace
        max={6}
        normalize={(t) => t.trim().toLowerCase()}
        validate={(t) => EMAIL.test(t) || \`“\${t}”不是有效的邮箱地址\`}
      />
    </div>
  )
}`,
})
