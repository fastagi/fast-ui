'use client'

import { useEffect, useRef, useState } from 'react'
import { AgentTeam } from '@/components/kit/agent-team-kit'

const avatar = (letter: string, color: string) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${color}"/><text x="32" y="43" fill="white" text-anchor="middle" font-family="sans-serif" font-size="32">${letter}</text></svg>`,
)

export function Example({ en = false }: { en?: boolean } = {}) {
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const node = root.current
    if (!node || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const prompt = en ? 'Review the release' : '检查交付页面'
  return <div ref={root} data-team-prompt={prompt} className="aspect-[3/2] w-full max-w-[500px]">
    {visible && <AgentTeam key={en ? 'en' : 'zh'} label={en ? 'Design, development and QA review a release' : '设计、开发和测试共同检查交付页面'} prompt={prompt} members={[
      { role: en ? 'Design' : '设计', avatar: avatar('D', '#4b62ae') },
      { role: en ? 'Dev' : '开发', avatar: avatar('E', '#317666') },
      { role: en ? 'QA' : '测试', avatar: avatar('Q', '#965c3c') },
    ]} />}
  </div>
}
