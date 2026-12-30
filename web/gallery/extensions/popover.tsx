import { Popover } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  return <Popover label={en ? 'Check version' : '查看版本'}>FastUI · v2.8</Popover>
}
