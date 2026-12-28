import { ModelWheel } from '@/components/kit/model-wheel-kit'
import { Example } from '../examples/model-wheel'
import code from '../examples/model-wheel.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'model-wheel',
  name: 'ModelWheel',
  title: '模型滚轮',
  summary: '沿纵向轮换模型名称和标志。',
  thumb: (en) => <ModelWheel className="origin-top scale-[0.62]" label={en ? 'Models' : '模型'} />,
  render: (en) => <Example en={en} />,
  code,
})
