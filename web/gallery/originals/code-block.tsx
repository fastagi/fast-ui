import { CodeBlock } from '@/components/affectui/code-block-clean'
import { defineOriginal } from '../originals'

const config = `import { defineAgent } from './agent'

export const reviewer = defineAgent({
  name: '审查智能体',
  tools: ['read_file', 'run_tests', 'comment'],
  // 合并之前必须有人确认
  approval: { required: true, timeout: '2h' },
  maxSteps: 24,
  instructions: '先读改动说明，再逐个文件检查，只指出会影响运行结果的问题',
})
`

const result = `{
  "task": "检查登录接口的改动",
  "status": "passed",
  "tests": { "total": 128, "failed": 0 },
  "durationMs": 48210,
  "files": [
    "src/auth/login.ts",
    "src/auth/session.ts",
    "tests/auth/login.test.ts"
  ],
  "needsApproval": true
}
`

export default defineOriginal({
  slug: 'code-block',
  name: 'CodeBlock',
  title: '代码块',
  summary: '展示一段可以复制的代码，支持行号、标出重点行、自动换行和限定高度后内部滚动。',
  render: () => (
    <div className="flex w-[520px] max-w-full flex-col gap-4">
      <CodeBlock code={config} language="ts" filename="agents/reviewer.ts" showLineNumbers highlightLines={[6, 7]} />
      <CodeBlock code={'# 先在预览环境验证，再发布\npnpm test && pnpm deploy --env preview --message "升级登录接口，补齐会话过期的处理"'} language="bash" wrap />
      <CodeBlock code={result} language="json" filename="result.json" maxHeight={132} />
    </div>
  ),
  code: `import { CodeBlock } from '@/components/affectui/code-block-clean'

const code = \`import { defineAgent } from './agent'

export const reviewer = defineAgent({
  name: '审查智能体',
  tools: ['read_file', 'run_tests', 'comment'],
  // 合并之前必须有人确认
  approval: { required: true, timeout: '2h' },
  maxSteps: 24,
})\`

export function Example() {
  return (
    <CodeBlock
      code={code}
      language="ts"
      filename="agents/reviewer.ts"
      showLineNumbers
      highlightLines={[6, 7]}
    />
  )
}`,
})
