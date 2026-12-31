import { useState } from 'react'
import { ThinkingOrb } from '@/components/fastui/motion-signals'

export function Example({ en = false } = {}) {
  const [step, set] = useState(0)
  const labels = en ? ['Start thinking', 'Thinking…', 'Analysis ready'] : ['开始思考', '思考中…', '分析完成']
  const actions = en ? ['Start thinking', 'Finish thinking', 'Reset'] : ['开始思考', '结束思考', '重置光球']
  return (
    <ThinkingOrb
      mode={(['idle', 'thinking', 'done'] as const)[step]}
      label={labels[step]}
      action={actions[step]}
      onAction={() => set((step + 1) % 3)}
    />
  )
}
