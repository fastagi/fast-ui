'use client'

import { useLayoutEffect, useRef } from 'react'
import { GhostedChat } from '@/components/kit/ghosted-chat-kit'

// These illustration captions are static SVG/HTML text without public translation props.
const captions: Record<string, string> = {
  'No new messages': '暂无新消息',
  'Hi team!': '大家好！',
  'Are you by any chance looking for a recruiter?': '你们最近需要招聘专员吗？',
  'Hello?': '有人在吗？',
  'Read': '已读',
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
      <style>{`
        .kit-chat .ui-gc-stage[data-play] .ui-gc-status { animation: none; opacity: 1 }
        .kit-chat .ui-gc-stage[data-play] .ui-gc-bubble:nth-child(1) { animation-delay: 0ms }
        .kit-chat .ui-gc-stage[data-play] .ui-gc-bubble:nth-child(2) { animation-delay: 360ms }
        .kit-chat .ui-gc-stage[data-play] .ui-gc-bubble:nth-child(3) { animation-delay: 720ms }
        .kit-chat .ui-gc-stage[data-play] .ui-gc-read { animation-delay: 1150ms }
      `}</style>
      <GhostedChat className="kit-chat" label={en ? 'Three messages read, awaiting a reply' : '三条已读消息，等待回复'} />
      <p className="mt-2 text-center text-sm text-[var(--fu-ink-2)]">{en ? 'Three messages read, awaiting a reply' : '三条已读消息，等待回复'}</p>
    </div>
  )
}
