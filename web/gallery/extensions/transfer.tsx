import { Transfer } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <Transfer
      items={['GitHub', 'Linear', 'Notion', 'Slack']}
      labels={[en ? 'Available' : '可用', en ? 'Enabled' : '已启用']}
      initial={['Linear']}
    />
  )
}
