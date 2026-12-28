import { Example } from '../examples/region-dach'
import code from '../examples/region-dach.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'region-dach',
  name: 'RegionDach',
  title: '区域地图',
  summary: '切换地区，观察边界和相邻区域的层次。',
  render: (en) => <Example en={en} />,
  code,
})
