import { ColorPicker } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <ColorPicker label={en ? 'Brand color' : '品牌颜色'} initial="#5681de" />
}
