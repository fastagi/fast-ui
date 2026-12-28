import { CodeBlock } from '@/components/kit/code-block-clean'
import { defineKit } from '../kit'
import { CodeBlockExample } from '../examples/code-block'
import code from '../examples/code-block.tsx?raw'

export default defineKit({
  slug: 'code-block',
  name: 'CodeBlock',
  title: '代码块',
  summary: '展示一段可以复制的代码，支持行号、标出重点行、自动换行和限定高度后内部滚动。',
  thumb: () => <CodeBlock code={'const agent = {\n  name: "审查助手",\n  maxSteps: 24,\n}'} language="ts" filename="reviewer.ts" showLineNumbers />,
  render: () => <CodeBlockExample />,
  code,
})
