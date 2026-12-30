import { ConfigProvider } from '@/components/fastui/arrangement'
import { Button } from '@/components/fastui/button'

export function Example({ en = false } = {}) {
  return (
    <ConfigProvider disabled>
      <Button>{en ? 'Save' : '保存'}</Button>
    </ConfigProvider>
  )
}
