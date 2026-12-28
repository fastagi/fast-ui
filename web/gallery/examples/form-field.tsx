'use client'

import { useState } from 'react'
import { FormField } from '@/components/kit/form-field-clean'
import { NumberInput } from '@/components/kit/number-input-clean'
import { SegmentedControl } from '@/components/kit/segmented-control-clean'
import { TextField } from '@/components/kit/text-field-clean'

export function FormFieldExample() {
  const [name, setName] = useState('审查助手')
  const [budget, setBudget] = useState<number | null>(120)
  return (
    <div className="grid w-[380px] max-w-full gap-4">
      <FormField label="智能体名称" required hint="会显示在任务和审查记录里。" error={name.trim() ? undefined : '请填写名称。'} counter={`${name.length}/20`}>
        <TextField value={name} maxLength={20} onChange={(e) => setName(e.target.value)} />
      </FormField>
      <FormField label="单次运行预算" hint="单位是元，用完后自动停止。" error={budget !== null && budget > 100 ? '当前方案每次最多 100 元。' : undefined}>
        <NumberInput prefix="¥" locale="zh-CN" min={0} max={500} step={10} value={budget} onValueChange={setBudget} />
      </FormField>
      <FormField label="思考深度" hint="越深越慢，适合复杂的改动。">
        {(field) => (
          <SegmentedControl
            aria-labelledby={field.labelId}
            variant="tray"
            fullWidth
            defaultValue="medium"
            options={[{ value: 'low', label: '快速' }, { value: 'medium', label: '标准' }, { value: 'high', label: '深入' }]}
          />
        )}
      </FormField>
      <FormField label="通知邮箱（选填）">
        <TextField aria-label="通知邮箱（选填）" type="email" placeholder="team@example.com" />
      </FormField>
      <FormField label="代码仓库" hint="创建后不能更换。" disabled>
        <TextField defaultValue="payment-service" />
      </FormField>
    </div>
  )
}
