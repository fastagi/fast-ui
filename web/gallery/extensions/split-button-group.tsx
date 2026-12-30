import { useState } from 'react'
import { SplitButtonGroup } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <SplitButtonGroup
        label={en ? 'Export' : '导出'}
        more={en ? 'Other formats' : '更多格式'}
        onClick={() => setResult('PDF')}
        items={[
          { label: 'CSV', onSelect: () => setResult('CSV') },
          { label: 'JSON', onSelect: () => setResult('JSON') },
        ]}
      />
      <output>{result}</output>
    </div>
  )
}
