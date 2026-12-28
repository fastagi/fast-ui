import { Example } from '../examples/shimmer-loader'
import code from '../examples/shimmer-loader.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'shimmer-loader',
  name: 'ShimmerText',
  title: '流光占位',
  summary: '对比文字和内容骨架的加载反馈。',
  render: (en) => <Example en={en} />,
  code,
})
