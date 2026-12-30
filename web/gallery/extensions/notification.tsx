import { Notification } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  return (
    <Notification title={en ? 'Export complete' : '导出完成'} closeLabel={en ? 'Close' : '关闭'}>
      Atlas.pdf · 2.4 MB
    </Notification>
  )
}
