import { useState } from 'react'
import { IconButton } from '@/components/fastui/arrangement'
import { Plus } from 'lucide-react'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <IconButton variant="secondary" label={en ? 'Add' : '添加'} onClick={() => setResult(en ? 'Added' : '已添加')}>
        <Plus />
      </IconButton>
      <output>{result}</output>
    </div>
  )
}
