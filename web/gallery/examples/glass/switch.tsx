'use client'

import { useState } from 'react'
import { GlassBackdrop, type GlassBackdropTone, GlassSwitch } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  const [on, setOn] = useState(true)
  return <GlassBackdrop tone={tone}>
    <div className="grid w-full min-w-0 max-w-[300px] grid-cols-1 gap-3">
      <GlassSwitch label={en ? 'Completion alerts' : '任务完成通知'} checked={on} onChange={(e) => setOn(e.target.checked)} />
      <GlassSwitch label={en ? 'Play a sound' : '播放提示音'} disabled={!on} />
    </div>
  </GlassBackdrop>
}
