import { useState } from 'react'
import { Switch } from '@/components/affectui/switch-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [auto, setAuto] = useState(true)
  const [merge, setMerge] = useState(false)
  return (
    <div className="grid w-[400px] max-w-full gap-6">
      <div className="grid gap-4">
        <Switch
          placement="end"
          label="自动运行测试"
          description="智能体每次提交代码后，立即跑一遍测试"
          checked={auto}
          onChange={(e) => {
            setAuto(e.target.checked)
            if (!e.target.checked) setMerge(false)
          }}
        />
        <Switch
          placement="end"
          label="测试通过后自动合并"
          description={auto ? '仅限低风险的改动' : '需要先打开自动运行测试'}
          disabled={!auto}
          checked={merge}
          onChange={(e) => setMerge(e.target.checked)}
        />
        <Switch placement="end" label="部署失败时通知我" defaultChecked />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Switch label="夜间运行" defaultChecked />
        <Switch size="sm" label="精简日志" />
        <Switch size="sm" aria-label="显示行号" defaultChecked />
        <Switch label="由管理员开启" checked disabled readOnly />
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'switch',
  name: 'Switch',
  title: '开关',
  summary: '打开或关闭一项立即生效的设置，可以带说明文字，也可以靠右排成设置行。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Switch } from '@/components/affectui/switch-clean'

export function Example() {
  const [on, setOn] = useState(true)

  return (
    <div style={{ width: 400, maxWidth: '100%' }}>
      <Switch
        placement="end"
        label="自动运行测试"
        description="智能体每次提交代码后，立即跑一遍测试"
        checked={on}
        onChange={(e) => setOn(e.target.checked)}
      />
    </div>
  )
}`,
})
