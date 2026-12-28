import { TabOverload } from '@/components/kit/tab-overload-kit'
import { Example } from '../examples/tab-overload'
import code from '../examples/tab-overload.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'tab-overload',
  name: 'TabOverload',
  title: '多窗口示意',
  summary: '说明多个窗口和标签同时打开的工作状态。',
  thumb: (en) => <TabOverload label={en ? 'Overlapping browser windows and tabs' : '同时打开的浏览器窗口和标签页'} />,
  render: (en) => <Example en={en} />,
  code,
})
