import { BackTop } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return <BackTop label={en ? 'Back to top' : '回到顶部'} />
}
