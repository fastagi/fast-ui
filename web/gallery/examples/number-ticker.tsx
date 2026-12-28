'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { NumberTicker } from '@/components/kit/number-ticker-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [count, setCount] = useState(1280)
  return (
    <div className="flex items-center gap-3 text-2xl tabular-nums">
      <Button variant="secondary" aria-label={en ? 'Subtract 25' : '减少 25'} onClick={() => setCount((n) => n - 25)}>−</Button>
      <div className="min-w-[5ch] text-center"><NumberTicker value={count} duration={520} locale={en ? 'en-US' : 'zh-CN'} /></div>
      <Button variant="secondary" aria-label={en ? 'Add 25' : '增加 25'} onClick={() => setCount((n) => n + 25)}>+</Button>
    </div>
  )
}
