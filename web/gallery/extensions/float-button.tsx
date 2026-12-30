import { useState } from 'react'
import { FloatButton } from '@/components/fastui/layers'
import { Plus } from 'lucide-react'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <FloatButton label={en ? 'Add' : '添加'} onClick={() => setResult(en ? 'Added' : '已添加')}>
        <Plus />
      </FloatButton>
      <output>{result}</output>
    </div>
  )
}
