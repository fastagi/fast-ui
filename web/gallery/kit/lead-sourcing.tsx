import { Example } from '../examples/lead-sourcing'
import code from '../examples/lead-sourcing.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'lead-sourcing',
  name: 'LeadSourcing',
  title: '线索来源',
  summary: '说明多种来源的线索如何集中到一个工作流。',
  render: (en) => <Example en={en} />,
  code,
})
