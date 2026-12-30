import { TimePicker } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <TimePicker label={en ? 'Time' : '时间'} defaultValue="09:30" />
}
