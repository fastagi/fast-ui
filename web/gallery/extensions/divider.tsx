import { Divider } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return <Divider>{en ? 'More options' : '更多选项'}</Divider>
}
