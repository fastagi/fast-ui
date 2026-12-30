import { Space } from '@/components/fastui/arrangement'
import { Button } from '@/components/fastui/button'

export function Example({ en = false } = {}) {
  return (
    <Space>
      <Button variant="secondary">{en ? 'Cancel' : '取消'}</Button>
      <Button>{en ? 'Save' : '保存'}</Button>
    </Space>
  )
}
