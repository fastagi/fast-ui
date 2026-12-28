'use client'

import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { GlassBackdrop, type GlassBackdropTone, GlassButton, GlassProgress } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  const [value, setValue] = useState(60)
  return <GlassBackdrop tone={tone}>
    <div className="grid w-full min-w-0 max-w-[320px] grid-cols-1 justify-items-center gap-4">
      <GlassProgress value={value} label={en ? 'Completed' : '已完成'} />
      <div className="flex gap-2">
        <GlassButton variant="secondary" size="icon" aria-label={en ? 'Decrease progress' : '减少进度'} disabled={value === 0} icon={<Minus />} onClick={() => setValue(value - 10)} />
        <GlassButton variant="secondary" size="icon" aria-label={en ? 'Increase progress' : '增加进度'} disabled={value === 100} icon={<Plus />} onClick={() => setValue(value + 10)} />
      </div>
    </div>
  </GlassBackdrop>
}
