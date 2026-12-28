'use client'

import { useState } from 'react'
import { GlassBackdrop, type GlassBackdropTone, GlassSearch } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  const [term, setTerm] = useState('')
  const names = en ? ['Design guide', 'Components', 'Icons'] : ['设计规范', '组件库', '图标库']
  const result = names.filter((name) => name.toLowerCase().includes(term.trim().toLowerCase()))
  return <GlassBackdrop tone={tone}>
    <div className="w-full max-w-[340px]">
      <GlassSearch label={en ? 'Search resources' : '搜索资源'} placeholder={en ? 'Search resources' : '搜索资源'} value={term} onChange={(e) => setTerm(e.target.value)} />
      <p role="status" className="mt-3 text-center text-[13px]">{result.join('　·　') || (en ? 'No matching resources' : '没有匹配的资源')}</p>
    </div>
  </GlassBackdrop>
}
