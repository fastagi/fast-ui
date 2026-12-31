import { useState } from 'react'
import { SlidingChoice } from '@/components/fastui/interaction'

export function Example({ en = false } = {}) {
  const [value, setValue] = useState('week')
  return (
    <SlidingChoice
      label={en ? 'Period' : '时间范围'}
      value={value}
      onChange={setValue}
      items={[
        { id: 'day', label: en ? 'Day' : '日' },
        { id: 'week', label: en ? 'Week' : '周' },
        { id: 'month', label: en ? 'Month' : '月' },
      ]}
    />
  )
}
