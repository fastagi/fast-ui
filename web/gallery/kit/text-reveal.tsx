import { Example } from '../examples/text-reveal'
import code from '../examples/text-reveal.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'text-reveal',
  name: 'TextReveal',
  title: '文字显现',
  summary: '重播逐字显现的标题动效。',
  render: (en) => <Example en={en} />,
  code,
})
