import { Banner } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  return (
    <Banner title={en ? 'Update available' : '有新版本'} closeLabel={en ? 'Close' : '关闭'}>
      {en ? 'Refresh to apply' : '刷新后生效'}
    </Banner>
  )
}
