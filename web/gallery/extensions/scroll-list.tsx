import { ScrollList } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <ScrollList
      label={en ? 'Time zone' : '时区'}
      items={['London', 'Paris', 'Dubai', 'Mumbai', 'Shanghai', 'Tokyo', 'Sydney']}
    />
  )
}
