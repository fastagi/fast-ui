import { useState } from 'react'
import { PermissionScope, defaultPermissionScopes, type PermissionScopeOption } from '@/components/fastui/permission-scope'
import { attrs, defineDoc } from '../doc'

const hostScopes: PermissionScopeOption[] = [
  { value: 'page', label: '只这个页面', description: 'docs.example.com/guide' },
  { value: 'site', label: '整个网站', description: 'docs.example.com' },
]

function ScopeDemo({ legend, wide, disabled }: { legend: string; wide: boolean; disabled: boolean }) {
  const options = wide ? defaultPermissionScopes : defaultPermissionScopes.slice(0, 2)
  const [scope, setScope] = useState(options[0].value)
  return (
    <div className="w-full max-w-[420px]">
      <PermissionScope legend={legend} options={options} value={scope} onValueChange={setScope} disabled={disabled} />
      <p role="status" className="mt-3 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">现在选的是：{options.find((o) => o.value === scope)?.label}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'permission-scope',
  source: 'permission-scope',
  summary: '决定这次放开多大的权限，默认只给最小的。',
  controls: {
    legend: { type: 'text', label: '标题', default: '允许安装 zustand 5' },
    wide: { type: 'boolean', label: '提供“总是允许”', default: true },
    disabled: { type: 'boolean', label: '不可用', default: false },
  },
  render: (v) => <ScopeDemo {...v} />,
  code: ({ legend, wide, disabled }) => `import { useState } from 'react'
import { PermissionScope${wide ? '' : ', defaultPermissionScopes'} } from '@/components/fastui/permission-scope'

export function Example() {
  const [scope, setScope] = useState('once')
  return (
    <PermissionScope${attrs({ legend, disabled }, { disabled: false }, 4).trimEnd()}${wide ? '' : '\n      options={defaultPermissionScopes.slice(0, 2)}'}
      value={scope}
      onValueChange={setScope}
    />
  )
}`,
  thumb: () => <PermissionScope className="text-left" legend="允许安装 zustand 5" options={defaultPermissionScopes.slice(0, 2)} />,
  examples: [
    {
      title: '换成自己的范围',
      note: '从小到大排，第一个会自动选上。',
      render: () => <div className="w-full max-w-[420px]"><PermissionScope legend="允许打开这个网址" options={hostScopes} /></div>,
      code: `import { PermissionScope, type PermissionScopeOption } from '@/components/fastui/permission-scope'

const scopes: PermissionScopeOption[] = ${JSON.stringify(hostScopes, null, 2).replace(/"(\w+)":/g, '$1:')}

export function Example() {
  return <PermissionScope legend="允许打开这个网址" options={scopes} name="scope" />
}`,
    },
  ],
  api: [
    { component: 'PermissionScope', props: [
      { name: 'legend', type: 'string', default: "'允许到什么范围'", description: '这一组选项在问什么。' },
      { name: 'options', type: 'readonly PermissionScopeOption[]', default: 'defaultPermissionScopes', description: '从小到大排。默认是一次、这个任务、这个仓库。' },
      { name: 'value', type: 'string', description: '当前选的范围。不传就由组件自己记。' },
      { name: 'onValueChange', type: '(value: string) => void', description: '换了范围时执行。' },
      { name: 'name', type: 'string', description: '放在表单里提交时的字段名。' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '整组不可用。' },
    ] },
    { component: 'PermissionScopeOption', props: [
      { name: 'value', type: 'string', description: '范围的值。' },
      { name: 'label', type: 'string', description: '范围的名字。' },
      { name: 'description', type: 'string', description: '具体允许什么，或者什么时候失效。' },
    ] },
  ],
  whenToUse: ['同一个权限可以只给一次，也可以给久一点', '放在 DecisionCard 里，和“允许”按钮一起用'],
  whenNot: ['只有允许和拒绝，直接用 DecisionCard', '在设置页管理长期权限，用列表'],
  keyboard: [{ keys: 'Tab', action: '进入这一组' }, { keys: '↑ / ↓', action: '换范围' }],
  forAgents: ['options 必须从小到大排，第一个就是默认值', '不要默认选“总是允许”，也不要记住上次选的大范围', '长期权限的说明里要写在哪里收回', '提交时把范围和决定一起发给服务器'],
})
