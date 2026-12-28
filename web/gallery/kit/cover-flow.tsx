import { CoverFlow } from '@/components/kit/cover-flow-kit'
import { Example, covers } from '../examples/cover-flow'
import code from '../examples/cover-flow.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'cover-flow',
  name: 'CoverFlow',
  title: '封面轮播',
  summary: '用拖动、按键或翻页按钮对比几种封面。',
  thumb: (en) => <CoverFlow items={covers(en)} controls={false} caption={false} ticks={false} itemWidth={104} itemHeight={136} sound={false} aria-label={en ? 'Design handbook' : '设计手册'} />,
  render: (en) => <Example en={en} />,
  code,
})
