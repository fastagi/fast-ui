import { Collapsible } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Collapsible label={en ? 'View changes' : '查看变更'}>
      {en ? 'Updated themes and interactions.' : '更新了主题和交互细节。'}
    </Collapsible>
  )
}
