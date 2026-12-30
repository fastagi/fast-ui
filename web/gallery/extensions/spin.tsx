import { Spin } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  return <Spin label={en ? 'Syncing' : '正在同步'} />
}
