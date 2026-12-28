'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { TextReveal } from '@/components/kit/text-reveal-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [play, setPlay] = useState(0)
  return <div className="grid justify-items-center gap-4">
    <TextReveal key={play} text={en ? 'Review complete' : '审查完成，等待确认'} by={en ? 'word' : 'char'} stagger={en ? 95 : 32} duration={380} className="text-center text-xl font-medium" />
    <Button size="sm" variant="secondary" onClick={() => setPlay((n) => n + 1)}>{en ? 'Replay title' : '重播标题'}</Button>
  </div>
}
