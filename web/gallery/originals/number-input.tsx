import { Timer } from 'lucide-react'
import { useState } from 'react'
import { NumberInput } from '@/components/affectui/number-input-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [tokens, setTokens] = useState<number | null>(32000)
  const [agents, setAgents] = useState<number | null>(6)
  return (
    <div className="grid w-[520px] max-w-full gap-x-5 gap-y-4 sm:grid-cols-2">
      <NumberInput label="单次运行上限" unit="tokens" locale="zh-CN" min={1000} max={200000} step={1000} value={tokens} onValueChange={setTokens} hint="到达上限后停止输出。" />
      <NumberInput label="同时运行的智能体" unit="个" locale="zh-CN" min={1} max={10} value={agents} onValueChange={setAgents} hint="当前方案最多 4 个。" error={agents !== null && agents > 4 ? '超过当前方案的 4 个。' : undefined} />
      <NumberInput label="单次预算" prefix="¥" locale="zh-CN" min={0} max={100} step={5} defaultValue={25} formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
      <NumberInput label="合并所需的测试覆盖率" unit="%" locale="zh-CN" min={0} max={100} step={5} defaultValue={80} />
      <NumberInput label="超时时间" prefix={<Timer />} unit="分钟" locale="zh-CN" min={1} max={120} placeholder="30" optional />
      <NumberInput label="失败后重试" unit="次" locale="zh-CN" defaultValue={3} disabled />
      <div className="grid items-end gap-3 sm:col-span-2 sm:grid-cols-3">
        <NumberInput aria-label="小号" size="sm" unit="次" min={0} max={99} defaultValue={2} />
        <NumberInput aria-label="中号" size="md" unit="次" min={0} max={99} defaultValue={4} />
        <NumberInput aria-label="大号" size="lg" unit="次" min={0} max={99} defaultValue={8} />
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'number-input',
  name: 'NumberInput',
  title: '数字输入框',
  summary: '用加减按钮、方向键或直接输入来调整一个数字，支持范围、步长、单位和格式。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { NumberInput } from '@/components/affectui/number-input-clean'

export function Example() {
  const [tokens, setTokens] = useState<number | null>(32000)
  return (
    <form style={{ display: 'grid', gap: 16, width: 280 }}>
      <NumberInput
        label="单次运行上限"
        unit="tokens"
        locale="zh-CN"
        min={1000}
        max={200000}
        step={1000}
        value={tokens}
        onValueChange={setTokens}
        hint="到达上限后停止输出。"
      />
      <NumberInput
        label="单次预算"
        name="budget"
        prefix="¥"
        locale="zh-CN"
        min={0}
        max={100}
        step={5}
        defaultValue={25}
        formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
      />
    </form>
  )
}`,
})
