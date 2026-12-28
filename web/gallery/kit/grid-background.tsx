import { Example } from '../examples/grid-background'
import code from '../examples/grid-background.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'grid-background',
  name: 'GridBackground',
  title: '动态网格',
  summary: '在独立展示区查看缓慢移动的细网格。',
  render: (en) => <Example en={en} />,
  code,
})
