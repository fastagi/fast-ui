import { TestimonialWall } from '@/components/kit/testimonial-wall-clean'
import { Example, english, zh } from '../examples/testimonial-wall'
import code from '../examples/testimonial-wall.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'testimonial-wall',
  name: 'TestimonialWall',
  title: '反馈墙',
  summary: '使用标明来源的模拟反馈，观察多列滚动与暂停效果。',
  thumb: (en) => <TestimonialWall items={en ? english : zh} label={en ? 'Sample quotes' : '示例反馈'} columns={1} className="[--ui-twc-height:196px]" speed={12} />,
  render: (en) => <Example en={en} />,
  code,
})
