'use client'

import { useState } from 'react'
import { Folder, FolderOpen } from 'lucide-react'
import { GlassBackdrop, type GlassBackdropTone, GlassButton, GlassPanel } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const files = en ? ['Design notes.md', 'Icon set.svg', 'Handoff.pdf'] : ['设计说明.md', '图标清单.svg', '交付记录.pdf']
  const Icon = expanded ? FolderOpen : Folder
  return <GlassBackdrop tone={tone}>
    <GlassPanel aria-label={en ? 'Project files' : '项目文件'}>
      <div className="flex items-center gap-3">
        <Icon size={20} aria-hidden />
        <h3>{en ? 'Project files' : '项目文件'}</h3>
        <span className="ml-auto text-xs opacity-80">{en ? '3 files' : '3 项'}</span>
      </div>
      {expanded ? (
        <ul className="my-3 list-none divide-y divide-white/15 p-0 text-[13px] font-normal">
          {files.map((file) => <li key={file} className="py-1">{file}</li>)}
        </ul>
      ) : <p>{en ? 'Review the design notes, icons and handoff.' : '查看本次交付的设计说明、图标和记录。'}</p>}
      <GlassButton size="sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {en ? expanded ? 'Hide files' : 'View files' : expanded ? '收起列表' : '查看文件'}
      </GlassButton>
    </GlassPanel>
  </GlassBackdrop>
}
