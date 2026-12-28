'use client'

import { Bell, Bookmark, Check, Copy, ListFilter, PanelRight, Pin, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/components/kit/icon-button-clean'

export function IconButtonExample() {
  const [pinned, setPinned] = useState(true)
  const [panel, setPanel] = useState(false)
  const [saved, setSaved] = useState(false)
  const [notify, setNotify] = useState(false)
  const [running, setRunning] = useState(false)
  const [added, setAdded] = useState(0)
  const [notice, setNotice] = useState('')
  const count = 1 + added + Number(!pinned) + Number(!running)
  const summary = '当前显示 ' + count + ' 项任务'

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary)
      setNotice('已复制任务摘要')
    } catch { setNotice('浏览器未允许复制') }
  }

  return (
    <div className="flex max-w-full flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-1.5">
        <IconButton variant="secondary" icon={<ListFilter />} label="只看运行中" pressed={running} onClick={() => { setRunning(!running); setNotice('') }} />
        <IconButton variant="secondary" icon={<Pin />} label="只看置顶任务" pressed={pinned} onClick={() => { setPinned(!pinned); setNotice('') }} />
        <IconButton variant="secondary" icon={<PanelRight />} label="任务详情" pressed={panel} onClick={() => setPanel(!panel)} />
        <IconButton variant="primary" icon={<Plus />} label="新建任务" onClick={() => { setAdded(added + 1); setNotice('已添加置顶任务') }} />
      </div>
      <div className="flex flex-wrap justify-center gap-1">
        <IconButton icon={notice === '已复制任务摘要' ? <Check /> : <Copy />} label="复制任务摘要" onClick={copy} />
        <IconButton icon={<Bookmark />} label="收藏" pressed={saved} onClick={() => { setSaved(!saved); setNotice(saved ? '已取消收藏' : '已收藏') }} />
        <IconButton icon={<Trash2 />} label="删除，任务运行时不可用" disabled />
        <IconButton size="sm" icon={<Bell />} label="任务完成时提醒" pressed={notify} onClick={() => { setNotify(!notify); setNotice(notify ? '提醒已关闭' : '已开启本地提醒示例') }} />
      </div>
      <div role="status" className="text-center text-sm text-[var(--fu-ink-2)]">
        <p>{summary}</p>
        {panel && <p>键盘导航检查 · 运行中 · 已置顶</p>}
        <p className="min-h-5">{notice}</p>
      </div>
    </div>
  )
}
