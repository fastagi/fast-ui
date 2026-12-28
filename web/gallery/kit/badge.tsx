import { Check, X } from 'lucide-react'
import { Badge } from '@/components/kit/badge-clean'
import { defineKit } from '../kit'
import { BadgeExample } from '../examples/badge'
import code from '../examples/badge.tsx?raw'

export default defineKit({
  slug: 'badge',
  name: 'Badge',
  title: '徽标',
  summary: '用一两个字和一种浅色说明状态，可以带圆点、图标或数量，进行中的圆点会轻轻跳动。',
  thumb: () => <div className="grid grid-cols-2 justify-items-center gap-3"><Badge size="md" tone="info" live>正在部署</Badge><Badge size="md" tone="success" icon={<Check />}>检查通过</Badge><Badge size="md" tone="warning" dot>等你确认</Badge><Badge size="md" tone="danger" icon={<X />}>构建失败</Badge></div>,
  render: () => <BadgeExample />,
  code,
})
