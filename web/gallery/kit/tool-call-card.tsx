import { defineKit } from '../kit'
import { ToolCallCardExample } from '../examples/tool-call-card'
import code from '../examples/tool-call-card.tsx?raw'

export default defineKit({
  slug: 'tool-call-card',
  name: 'ToolCallCard',
  title: '工具调用卡片',
  summary: '用一行显示智能体调用了什么工具、进度和耗时，展开能看到参数、结果和报错。',
  render: () => <ToolCallCardExample />,
  code,
})
