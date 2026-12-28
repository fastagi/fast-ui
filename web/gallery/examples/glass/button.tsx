'use client'

import { useState } from 'react'
import { Check, Plus, RotateCcw } from 'lucide-react'
import { GlassBackdrop, type GlassBackdropTone, GlassButton } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  const [state, setState] = useState('idle')
  const saved = state === 'queued'
  return <GlassBackdrop tone={tone}>
    <div className="@container w-full">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center justify-center gap-2.5 @[280px]:flex @[280px]:flex-wrap">
        <GlassButton className="col-span-2" icon={saved ? <Check /> : <Plus />} disabled={saved} onClick={() => setState('queued')}>
          {en ? saved ? 'Queued' : 'Queue' : saved ? '已加入' : '加入队列'}
        </GlassButton>
        <GlassButton variant="secondary" onClick={() => setState(state === 'idle' ? 'later' : 'idle')}>{en ? saved ? 'Remove' : state === 'later' ? 'Undo' : 'Later' : saved ? '移出队列' : state === 'later' ? '撤销暂缓' : '稍后处理'}</GlassButton>
        <GlassButton variant="secondary" size="icon" aria-label={en ? 'Reset queue' : '重置队列'} icon={<RotateCcw />} onClick={() => setState('idle')} />
      </div>
    </div>
  </GlassBackdrop>
}
