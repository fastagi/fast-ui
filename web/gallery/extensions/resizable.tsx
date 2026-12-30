import { Resizable } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Resizable
      first={en ? 'Resources' : '资源'}
      second={en ? 'Preview' : '预览'}
      label={en ? 'Resize panes' : '改变宽度'}
    />
  )
}
