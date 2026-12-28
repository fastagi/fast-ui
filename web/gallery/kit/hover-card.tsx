import { defineKit } from '../kit'
import { HoverCardExample } from '../examples/hover-card'
import code from '../examples/hover-card.tsx?raw'

export default defineKit({
  slug: 'hover-card',
  name: 'HoverCard',
  title: '悬停卡片',
  summary: '悬停或聚焦名称查看简介，点击后在原处显示摘要。',
  render: () => <HoverCardExample />,
  code,
})
