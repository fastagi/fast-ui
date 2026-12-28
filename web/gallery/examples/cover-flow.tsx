'use client'

import { useLayoutEffect, useRef } from 'react'
import { CoverFlow } from '@/components/kit/cover-flow-kit'

const colors = ['#315852', '#334e84', '#91452e', '#393941']
const patterns = ['M8 16h48M8 32h32M8 48h40', 'M32 6a26 26 0 1 0 .1 0M16 32h32', 'M6 22h52M6 42h52M22 6v52M42 6v52', 'M8 32h48M36 12l20 20-20 20']

export function covers(en = false) {
  const names = en ? ['Type', 'Color', 'Grid', 'Motion'] : ['排版', '色彩', '网格', '动效']
  return names.map((title, i) => ({
    id: i, title,
    cover: (
      <div aria-hidden className="flex h-full flex-col justify-between p-[10%] text-white" style={{ background: colors[i] }}>
        <span className="text-xs tabular-nums opacity-80">0{i + 1}</span>
        <svg viewBox="0 0 64 64" className="w-1/2" fill="none" stroke="currentColor" strokeWidth="3">
          <path d={patterns[i]} />
        </svg>
        <span className="text-base font-medium">{title}</span>
      </div>
    ),
  }))
}

export function Example({ en = false }: { en?: boolean } = {}) {
  const items = covers(en)
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    const buttons = node.querySelectorAll('.ui-cf__nav')
    buttons[0]?.setAttribute('aria-label', en ? 'Previous' : '上一张')
    buttons[1]?.setAttribute('aria-label', en ? 'Next' : '下一张')
    node.querySelectorAll('.ui-cf__tick').forEach((tick, i) => {
      tick.setAttribute('aria-label', (en ? 'Show ' : '查看') + items[i].title)
    })
  }, [en])
  return (
    <div ref={root} className="w-full min-w-0 max-w-[540px]">
      <style>{`
        .kit-covers .ui-cf__caption { min-width: 90px }
        .kit-covers .ui-cf__row { gap: 12px }
        .kit-covers .ui-cf__tick { width: 28px; height: 28px }
      `}</style>
      <CoverFlow className="kit-covers" items={items} itemWidth={164} itemHeight={212}
        sound={false} aria-label={en ? 'Design handbook' : '设计手册'} />
    </div>
  )
}
