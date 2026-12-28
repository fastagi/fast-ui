'use client'

import { useState } from 'react'
import { ClipboardCheck, FileText, Hammer, Inbox, ListChecks, Search } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { LogoMarquee } from '@/components/kit/logo-marquee-clean'

const icons = [ClipboardCheck, FileText, Hammer, Inbox, ListChecks, Search]
const tools = (names: string[]) => names.map((name, i) => {
  const Icon = icons[i]
  return { name, svg: <Icon aria-hidden strokeWidth={1.6} /> }
})
const zh = tools(['审查', '笔记', '构建', '收件箱', '任务', '搜索'])
const english = tools(['Review', 'Notes', 'Build', 'Inbox', 'Tasks', 'Search'])

export function Example({ en = false }: { en?: boolean } = {}) {
  const [still, setStill] = useState(false)
  const logos = en ? english : zh
  const label = en ? 'Workspace tools' : '工作区工具'
  return (
    <div className="flex w-full max-w-[740px] flex-col items-center gap-6">
      {still ? <ul aria-label={label} className="flex flex-wrap justify-center gap-5">
        {logos.map(({ name, svg }) => <li key={name} className="flex items-center gap-2 text-sm">{svg}{name}</li>)}
      </ul> : <LogoMarquee logos={logos} label={label} labels="beside" speed={22} gap={38} />}
      <Button variant="secondary" size="sm" aria-pressed={still} onClick={() => setStill(!still)}>
        {en ? 'Static view' : '静态展示'}
      </Button>
    </div>
  )
}
