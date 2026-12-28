import { Example } from '../examples/enrichment-orbit'
import code from '../examples/enrichment-orbit.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'enrichment-orbit',
  name: 'EnrichmentOrbit',
  title: '数据轨道',
  summary: '围绕一个来源显示逐步汇集的数据节点。',
  render: (en) => <Example en={en} />,
  code,
})
