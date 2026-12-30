import { Rating } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <Rating label={en ? 'Rating' : '评分'} />
}
