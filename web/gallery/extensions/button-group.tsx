import { useState } from 'react'
import { ButtonGroup } from '@/components/fastui/arrangement'
import { Button } from '@/components/fastui/button'

export function Example({ en = false } = {}) {
  const [choice, setChoice] = useState(0)
  return (
    <ButtonGroup label={en ? 'Layout' : '布局'}>
      {[en ? 'List' : '列表', en ? 'Board' : '看板', en ? 'Calendar' : '日历'].map((item, i) => (
        <Button key={item} variant="secondary" aria-pressed={i === choice} onClick={() => setChoice(i)}>
          {item}
        </Button>
      ))}
    </ButtonGroup>
  )
}
