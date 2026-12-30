import { useState } from 'react'
import { HotKeys } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <HotKeys shortcut="K" onTrigger={() => setResult(en ? 'Triggered' : '已触发')}>
        {en ? 'Focus and press' : '聚焦后按键'}
      </HotKeys>
      <output>{result}</output>
    </div>
  )
}
