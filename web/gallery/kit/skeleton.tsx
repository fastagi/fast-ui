import { defineKit } from '../kit'
import { SkeletonExample } from '../examples/skeleton'
import code from '../examples/skeleton.tsx?raw'

export default defineKit({
  slug: 'skeleton',
  name: 'Skeleton',
  title: '骨架屏',
  summary: '内容加载时先用同样大小的灰块占位，数据到了再换上，页面不会跳动。',
  render: (en) => <SkeletonExample en={en} />,
  code,
})
