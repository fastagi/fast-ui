'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { TabOverload } from '@/components/kit/tab-overload-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [active, setActive] = useState(3)
  return (
    <div className="w-full max-w-[440px]">
      <style>{`
        .kit-windows[data-window] .ui-to-art :is(.ui-to-front,.ui-to-blobs) { opacity: 0 }
        .kit-windows[data-window] .ui-to-art .ui-to-content { opacity: .2 }
        .kit-windows[data-window="1"] .ui-to-art :is(.ui-to-front-1,.ui-to-blobs-1,.ui-to-content-1),
        .kit-windows[data-window="2"] .ui-to-art :is(.ui-to-front-2,.ui-to-blobs-2,.ui-to-content-2),
        .kit-windows[data-window="3"] .ui-to-art :is(.ui-to-front-3,.ui-to-blobs-3,.ui-to-content-3) { opacity: 1 }
      `}</style>
      <div className="kit-windows" data-window={active}>
        <TabOverload label={en ? 'Overlapping browser windows and tabs' : '同时打开的浏览器窗口和标签页'} />
      </div>
      <div role="group" aria-label={en ? 'Active window' : '当前窗口'} className="flex flex-wrap justify-center gap-2">
        {[1, 2, 3].map((n) => <Button key={n} size="sm" variant={n === active ? 'soft' : 'ghost'}
          aria-pressed={n === active} onClick={() => setActive(n)}>{en ? 'Tab ' : '窗口 '}{n}</Button>)}
      </div>
    </div>
  )
}
