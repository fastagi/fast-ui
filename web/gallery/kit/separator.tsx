import { defineKit } from '../kit'
import { SeparatorExample } from '../examples/separator'
import code from '../examples/separator.tsx?raw'

export default defineKit({
  slug: 'separator',
  name: 'Separator',
  title: '分隔线',
  summary: '用一条细线分开内容，可以横放、竖放，也可以在中间写一个短词。',
  render: () => <SeparatorExample />,
  code,
})
