import { useState } from 'react'
import { Popconfirm } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <Popconfirm
        label={en ? 'Remove' : '移除'}
        title={en ? 'Remove this item?' : '移除此项？'}
        confirm={en ? 'Remove' : '移除'}
        cancel={en ? 'Cancel' : '取消'}
        onConfirm={() => setResult(en ? 'Removed' : '已移除')}
      />
      <output>{result}</output>
    </div>
  )
}
