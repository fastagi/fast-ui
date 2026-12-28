import { defineKit } from '../kit'
import { ThinkingLoaderExample } from '../examples/thinking-loader'
import code from '../examples/thinking-loader.tsx?raw'

export default defineKit({
  slug: 'thinking-loader',
  name: 'ThinkingLoader',
  title: '思考状态',
  summary: '用一行小字说明智能体正在做什么，阶段依次切换，完成后变成对勾。',
  render: (en) => <ThinkingLoaderExample en={en} />,
  code,
})
