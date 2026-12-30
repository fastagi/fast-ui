import { InputNumber } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <InputNumber label={en ? 'Concurrency' : '并发数'} min={1} max={20} step={1} defaultValue={4} />
}
