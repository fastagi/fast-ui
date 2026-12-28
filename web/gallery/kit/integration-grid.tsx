import { Example } from '../examples/integration-grid'
import code from '../examples/integration-grid.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'integration-grid',
  name: 'IntegrationGrid',
  title: '应用图标阵列',
  summary: '在应用图标之间突出当前集成入口。',
  render: (en) => <Example en={en} />,
  code,
})
