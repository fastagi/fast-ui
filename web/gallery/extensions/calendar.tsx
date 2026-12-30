import { Calendar } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return <Calendar locale={en ? 'en-US' : 'zh-CN'} initial={new Date(2026, 5, 16)} />
}
