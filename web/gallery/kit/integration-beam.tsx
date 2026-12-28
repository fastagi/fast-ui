import { Example } from '../examples/integration-beam'
import code from '../examples/integration-beam.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'integration-beam',
  name: 'IntegrationBeam',
  title: '集成连线',
  summary: '用两侧应用和中心节点说明数据流向。',
  thumb: (en) => <div className="w-[460px] shrink-0 origin-top scale-[0.58]"><Example en={en} /></div>,
  render: (en) => <Example en={en} />,
  code,
})
