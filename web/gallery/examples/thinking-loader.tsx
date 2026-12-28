'use client'

import { useEffect, useState } from 'react'
import { ThinkingLoader } from '@/components/kit/thinking-loader-clean'

const zh = ['正在理解需求', '正在查找代码', '正在阅读相关文件', '正在编写方案']
const english = ['Reading brief', 'Finding code', 'Checking files', 'Writing plan']

export function ThinkingLoaderExample({ en = false }: { en?: boolean } = {}) {
  const phases = en ? english : zh
  const [phase, setPhase] = useState(0)
  const done = phase >= phases.length
  useEffect(() => {
    if (done) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase(phases.length)
      return
    }
    const timer = setTimeout(() => setPhase((p) => p + 1), 1500)
    return () => clearTimeout(timer)
  }, [phase, done, phases.length])

  return (
    <div className="flex w-[360px] max-w-full flex-col items-center gap-5">
      <ThinkingLoader phases={phases} phase={phase} done={done} doneLabel={en ? 'Plan ready' : '方案已就绪'} />
      <ThinkingLoader size="sm" phases={phases} phase={phase} done={done} doneLabel={en ? 'Review complete' : '审查完成'} />
      <ThinkingLoader variant="plain" phases={en ? ['Testing', 'Checking types', 'Building preview'] : ['正在运行测试', '正在检查类型', '正在构建预览']}
        phase={Math.min(phase, 2)} done={done} doneLabel={en ? 'Preview ready' : '预览就绪'} />
    </div>
  )
}
