import { Example } from '../examples/number-ticker'
import code from '../examples/number-ticker.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'number-ticker',
  name: 'NumberTicker',
  title: '滚动计数器',
  summary: '调整计数，观察多位数字向目标值滚动。',
  render: (en) => <Example en={en} />,
  code,
})
