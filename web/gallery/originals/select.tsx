import { Bug, FlaskConical, Gauge, Rocket, ScanSearch } from 'lucide-react'
import { useState } from 'react'
import { Select, type SelectOption } from '@/components/affectui/select-clean'
import { defineOriginal } from '../originals'

const agents: SelectOption[] = [
  { value: 'fix', label: '修复问题', description: '复现、修改并补上测试', icon: <Bug /> },
  { value: 'review', label: '评审代码', description: '检查改动，指出风险', icon: <ScanSearch /> },
  { value: 'test', label: '补充测试', description: '找出没有覆盖的分支', icon: <FlaskConical /> },
  { value: 'speed', label: '性能优化', description: '需要先连接监控', icon: <Gauge />, disabled: true },
  { value: 'deploy', label: '发布版本', description: '检查通过后再上线', icon: <Rocket /> },
]
const environments: SelectOption[] = [
  { value: 'dev', label: '开发环境' },
  { value: 'preview', label: '预览环境' },
  { value: 'production', label: '正式环境' },
]
const limits: SelectOption[] = [
  { value: '15', label: '15 分钟' },
  { value: '30', label: '30 分钟' },
  { value: '60', label: '1 小时' },
]

function Demo() {
  const [environment, setEnvironment] = useState<string | null>(null)
  return (
    <div className="flex w-[320px] max-w-full flex-col gap-5">
      <Select label="任务类型" options={agents} defaultValue="fix" hint="智能体会按类型准备工具和步骤" />
      <Select
        label="部署环境"
        placeholder="请选择"
        options={environments}
        value={environment}
        onChange={setEnvironment}
        error={environment ? undefined : '发布前需要选择环境'}
        required
      />
      <div className="grid grid-cols-3 items-center gap-2">
        <Select aria-label="时间上限，小号" size="sm" options={limits} defaultValue="15" />
        <Select aria-label="时间上限，中号" options={limits} defaultValue="30" />
        <Select aria-label="时间上限，大号" size="lg" options={limits} defaultValue="60" />
      </div>
      <Select label="代码仓库" options={[{ value: 'web', label: 'web-app' }]} defaultValue="web" hint="任务开始后不能更换" disabled />
    </div>
  )
}

export default defineOriginal({
  slug: 'select',
  name: 'Select',
  title: '下拉选择',
  summary: '从列表里选一项，选项可以带图标和说明，支持键盘、首字母定位和错误提示。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Select, type SelectOption } from '@/components/affectui/select-clean'

const environments: SelectOption[] = [
  { value: 'dev', label: '开发环境', description: '随时可以重建' },
  { value: 'preview', label: '预览环境', description: '给评审人查看' },
  { value: 'production', label: '正式环境', description: '需要先通过评审', disabled: true },
]

export function Example() {
  const [environment, setEnvironment] = useState<string | null>(null)
  return (
    <div style={{ width: 320 }}>
      <Select
        label="部署环境"
        placeholder="请选择"
        hint="检查通过后才会开始部署"
        options={environments}
        value={environment}
        onChange={setEnvironment}
        name="environment"
      />
    </div>
  )
}`,
})
