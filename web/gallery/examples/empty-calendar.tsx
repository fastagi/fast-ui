'use client'

import { useLayoutEffect, useRef } from 'react'
import { EmptyCalendar } from '@/components/kit/empty-calendar-kit'

// These illustration captions are static SVG/HTML text without public translation props.
const captions: Record<string, string> = {
  'Calendar': '日历',
  'EMPTY': '空闲',
  'Join meeting': '加入会议',
}

export function Example({ en = false }: { en?: boolean } = {}) {
  const scene = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (en || !scene.current) return
    const originals = new Map<Text, string>()
    const nodes = document.createTreeWalker(scene.current, NodeFilter.SHOW_TEXT)
    for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
      if (!(node instanceof Text)) continue
      const translated = captions[node.data.trim()]
      if (typeof translated !== 'string') continue
      originals.set(node, node.data)
      node.data = translated
    }
    return () => originals.forEach((value, node) => { node.data = value })
  }, [en])
  return (
    <div ref={scene} className="w-full max-w-[440px]">
      <EmptyCalendar label={en ? 'No events scheduled today' : '今天还没有安排'} />
      <p className="mt-2 text-center text-sm text-[var(--fu-ink-2)]">{en ? 'No events scheduled today' : '今天还没有安排'}</p>
    </div>
  )
}
