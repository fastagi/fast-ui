import { Badge } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return <Badge count={12}>{en ? 'Inbox' : '收件箱'}</Badge>
}
