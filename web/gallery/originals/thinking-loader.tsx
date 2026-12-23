import { useEffect, useState } from 'react'
import { ThinkingLoader } from '@/components/affectui/thinking-loader-clean'
import { defineOriginal } from '../originals'

const phases = ['正在理解需求', '正在查找代码', '正在阅读相关文件', '正在编写方案']
const doneLabel = (s: number) => `思考了 ${s} 秒`

function Demo() {
  // The last value, phases.length, means finished
  const [phase, setPhase] = useState(0)
  const done = phase >= phases.length

  useEffect(() => {
    if (done) return
    const id = setTimeout(() => setPhase((p) => p + 1), 1900)
    return () => clearTimeout(id)
  }, [phase, done])

  return (
    <div className="flex w-[360px] max-w-full flex-col items-center gap-5">
      <ThinkingLoader phases={phases} phase={phase} done={done} doneLabel={doneLabel} />
      <ThinkingLoader size="sm" phases={phases} phase={phase} done={done} doneLabel="方案已就绪" />
      <ThinkingLoader variant="plain" phases={['正在运行测试', '正在检查类型', '正在构建预览']} interval={2400} loop />
    </div>
  )
}

export default defineOriginal({
  slug: 'thinking-loader',
  name: 'ThinkingLoader',
  title: '思考状态',
  summary: '用一行小字说明智能体正在做什么，阶段依次切换，完成后变成对勾。',
  render: () => <Demo />,
  code: `import { ThinkingLoader } from '@/components/affectui/thinking-loader-clean'

export function Example({ streaming = false }: { streaming?: boolean }) {
  return (
    <ThinkingLoader
      phases={['正在理解需求', '正在查找代码', '正在阅读相关文件', '正在编写方案']}
      interval={2200}
      done={streaming}
      doneLabel={(s) => \`思考了 \${s} 秒\`}
    />
  )
}`,
})
