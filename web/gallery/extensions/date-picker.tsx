import { DatePicker } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <DatePicker label={en ? 'Date' : '日期'} defaultValue="2026-06-16" />
}
