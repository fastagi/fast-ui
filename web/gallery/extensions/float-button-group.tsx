import { useState } from 'react'
import { FloatButton, FloatButtonGroup } from '@/components/fastui/layers'
import { Plus, Minus } from 'lucide-react'

export function Example({ en = false } = {}) {
  const [choice, setChoice] = useState(0)
  return (
    <FloatButtonGroup label={en ? 'Zoom' : '缩放'}>
      <FloatButton label="+" onClick={() => setChoice(choice + 1)}>
        <Plus />
      </FloatButton>
      <output>{100 + choice * 10}%</output>
      <FloatButton label="−" disabled={choice <= -5} onClick={() => setChoice(choice - 1)}>
        <Minus />
      </FloatButton>
    </FloatButtonGroup>
  )
}
