import { Example } from '../examples/logo-cluster'
import code from '../examples/logo-cluster.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'logo-cluster',
  name: 'LogoCluster',
  title: '图标组合',
  summary: '查看一组工具围绕中心标志展开的动效。',
  render: (en) => <Example en={en} />,
  code,
})
