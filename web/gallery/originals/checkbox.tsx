import { useState } from 'react'
import { Checkbox } from '@/components/affectui/checkbox-clean'
import { defineOriginal } from '../originals'

const topics = [
  { id: 'review', label: '有合并请求等我审查' },
  { id: 'deploy', label: '部署成功或失败' },
  { id: 'digest', label: '每日工作小结', description: '每天 18:00 发一封，汇总所有智能体的进展' },
]

function Demo() {
  const [picked, setPicked] = useState(['review'])
  const [agreed, setAgreed] = useState(false)
  const all = picked.length === topics.length
  return (
    <div className="flex w-[360px] max-w-full flex-col gap-5">
      <fieldset aria-label="通知内容" className="m-0 flex min-w-0 flex-col gap-2.5 border-0 p-0">
        <Checkbox label="全部通知" checked={all} indeterminate={picked.length > 0 && !all} onChange={() => setPicked(all ? [] : topics.map((t) => t.id))} />
        <div className="flex flex-col gap-2.5 pl-[26px]">
          {topics.map((t) => (
            <Checkbox
              key={t.id}
              label={t.label}
              description={t.description}
              checked={picked.includes(t.id)}
              onChange={(e) => setPicked(e.target.checked ? [...picked, t.id] : picked.filter((id) => id !== t.id))}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-2">
        <Checkbox variant="card" defaultChecked label="合并前跑完整测试" description="测试没通过时不允许合并" />
        <Checkbox variant="card" label="自动部署到预览环境" description="每次提交后更新预览地址" />
      </div>
      <Checkbox label="安全扫描" description="由管理员统一开启，不能修改" defaultChecked disabled />
      <Checkbox
        label="我知道这次部署会短暂中断服务"
        checked={agreed}
        onChange={(e) => setAgreed(e.target.checked)}
        error={agreed ? undefined : '勾选后才能开始部署'}
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'checkbox',
  name: 'Checkbox',
  title: '复选框',
  summary: '可以带说明和报错的勾选框，全选只选了一部分时显示横线，也能做成整行可点的卡片。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Checkbox } from '@/components/affectui/checkbox-clean'

const topics = [
  { id: 'review', label: '有合并请求等我审查' },
  { id: 'deploy', label: '部署成功或失败' },
  { id: 'digest', label: '每日工作小结' },
]

export function Example() {
  const [picked, setPicked] = useState(['review'])
  const all = picked.length === topics.length

  return (
    <fieldset style={{ display: 'grid', gap: 10, border: 0, padding: 0 }}>
      <legend>哪些事情通知我</legend>
      <Checkbox
        label="全部"
        checked={all}
        indeterminate={picked.length > 0 && !all}
        onChange={() => setPicked(all ? [] : topics.map((t) => t.id))}
      />
      {topics.map((t) => (
        <Checkbox
          key={t.id}
          label={t.label}
          checked={picked.includes(t.id)}
          onChange={(e) => setPicked(e.target.checked ? [...picked, t.id] : picked.filter((id) => id !== t.id))}
        />
      ))}
    </fieldset>
  )
}`,
})
