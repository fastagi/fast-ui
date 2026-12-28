import { defineKit } from '../kit'
import { ScrollAreaExample } from '../examples/scroll-area'
import code from '../examples/scroll-area.tsx?raw'

export default defineKit({
  slug: 'scroll-area',
  name: 'ScrollArea',
  title: '滚动区域',
  summary: '固定大小的滚动区域，细滚动条在需要时出现，支持横向、纵向和边缘淡出。',
  render: () => <ScrollAreaExample />,
  code,
})
