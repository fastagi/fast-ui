import { RadioGroup } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <RadioGroup
      label={en ? 'Frequency' : '发送频率'}
      items={[en ? 'Live' : '实时', en ? 'Daily' : '每天', en ? 'Weekly' : '每周']}
    />
  )
}
