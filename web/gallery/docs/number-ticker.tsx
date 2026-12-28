import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { NumberTicker } from '@/components/fastui/number-ticker'
import { defineDoc } from '../doc'
import { useEnglish } from '../locale'

export function CounterDemo({ step = 25, fractionDigits = 0 }: { step?: number; fractionDigits?: number }) {
  const [count, setCount] = useState(1280)
  const en = useEnglish()
  return <div className="flex items-center justify-between gap-5 rounded-[var(--fu-r-card)] bg-[var(--fu-surface)] p-5 [box-shadow:var(--fu-shadow-card)]">
    <div>
      <p className="mb-1 text-[13px] text-[var(--fu-ink-2)]">{en ? 'Credits available' : '可用额度'}</p>
      <output className="text-[26px] font-medium"><NumberTicker value={count} fractionDigits={fractionDigits} /></output>
    </div>
    <div className="flex gap-2">
      <Button variant="secondary" size="icon" aria-label={en ? 'Decrease' : '减少额度'} icon={<Minus />} disabled={count < step} onClick={() => setCount(count - step)} />
      <Button variant="secondary" size="icon" aria-label={en ? 'Increase' : '增加额度'} icon={<Plus />} onClick={() => setCount(count + step)} />
    </div>
  </div>
}

export default defineDoc({
  slug: 'number-ticker',
  source: 'number-ticker',
  summary: '只滚动变化的数位。快速连按时直接显示最终值。',
  restartOn: [],
  controls: {
    step: { type: 'number', label: '步长', min: 1, max: 100, default: 25 },
    fractionDigits: { type: 'number', label: '小数位', min: 0, max: 2, default: 0 },
  },
  thumb: () => <CounterDemo />,
  render: (settings) => <CounterDemo {...settings} />,
  code: ({ step, fractionDigits }) => `import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { NumberTicker } from '@/components/fastui/number-ticker'

export function Credits() {
  const [count, setCount] = useState(1280)
  const step = ${step}
  return <div className="flex items-center justify-between gap-5 rounded-[var(--fu-r-card)] bg-[var(--fu-surface)] p-5 [box-shadow:var(--fu-shadow-card)]">
    <div>
      <p className="mb-1 text-[13px] text-[var(--fu-ink-2)]">可用额度</p>
      <output className="text-[26px] font-medium"><NumberTicker value={count} fractionDigits={${fractionDigits}} /></output>
    </div>
    <div className="flex gap-2">
      <Button variant="secondary" size="icon" aria-label="减少额度" icon={<Minus />} disabled={count < step} onClick={() => setCount(count - step)} />
      <Button variant="secondary" size="icon" aria-label="增加额度" icon={<Plus />} onClick={() => setCount(count + step)} />
    </div>
  </div>
}`,
  api: [{ component: 'NumberTicker', props: [
    { name: 'value', type: 'number', description: '当前实际数值。' },
    { name: 'fractionDigits', type: 'number', default: '0', description: '固定小数位，0 至 20。' },
    { name: 'locale', type: 'string', default: 'zh-CN', description: '数字分组与小数点格式。' },
    { name: 'className', type: 'string', description: '继承容器字号和语义颜色。' },
  ] }],
  whenToUse: ['预算、完成数、当前额度等用户正在观察的数值。'],
  whenNot: ['快速刷新的日志和密集表格。'],
  forAgents: ['用同一组件实例更新数值，避免按值重建。', '让周围的文本说明单位，读屏只需获取最终值。'],
})
