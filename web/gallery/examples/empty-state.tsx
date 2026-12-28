'use client'

import { CalendarClock, Plus, SearchX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { EmptyState } from '@/components/kit/empty-state-clean'
import { TextField } from '@/components/kit/text-field-clean'

export function ScheduleExample({ en = false }: { en?: boolean } = {}) {
  const [task, setTask] = useState('')
  const [draft, setDraft] = useState<string>()
  const [editing, setEditing] = useState(false)
  const [query, setQuery] = useState('')
  const name = draft ?? (en ? 'Daily work summary' : '整理每日工作摘要')
  const create = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const changed = useRef(false)
  useEffect(() => {
    if (changed.current && !editing) (task ? search : create).current?.focus()
  }, [editing, task])
  const clear = () => { setQuery(''); search.current?.focus() }

  return (
    <div className="grid w-full max-w-[420px] gap-4">
      {editing ? (
        <form className="grid gap-4" onKeyDown={(event) => {
          if (event.key === 'Escape' && !event.nativeEvent.isComposing) setEditing(false)
        }} onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          setTask(name.trim())
          setEditing(false)
        }}>
          <TextField autoFocus label={en ? 'Task name' : '任务名称'} hint={en ? 'Every day at 09:00 · Local demo' : '每天 09:00 · 仅在本页演示'}
            value={name} onChange={(event) => setDraft(event.target.value)} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>{en ? 'Cancel' : '取消'}</Button>
            <Button type="submit" disabled={!name.trim()}>{en ? 'Create task' : '创建任务'}</Button>
          </div>
        </form>
      ) : !task ? (
        <EmptyState bare icon={<CalendarClock />} title={en ? 'No scheduled tasks' : '还没有定时任务'}
          text={en ? 'Schedule your first daily summary.' : '创建第一个任务，让助手每天按时整理工作摘要。'}
          action={<Button ref={create} icon={<Plus />} onClick={() => { changed.current = true; setEditing(true) }}>{en ? 'Schedule a task' : '新建定时任务'}</Button>} />
      ) : (
        <>
          <TextField ref={search} label={en ? 'Search tasks' : '搜索定时任务'} clearable value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) clear() }} />
          {task.toLowerCase().includes(query.trim().toLowerCase()) ? (
            <div className="flex flex-wrap items-center gap-3">
              <CalendarClock size={20} aria-hidden />
              <div role="status" className="min-w-0 flex-1 basis-36 [overflow-wrap:anywhere]">
                {task}<br /><small>{en ? 'Daily at 09:00 · Demo' : '每天 09:00 · 本地演示'}</small>
              </div>
              <Button variant="secondary" onClick={() => { setTask(''); setQuery(''); setDraft(undefined) }}>{en ? 'Reset demo' : '清空示例'}</Button>
            </div>
          ) : (
            <EmptyState bare icon={<SearchX />} title={en ? 'No matching tasks' : '没有匹配的任务'} text={en ? 'Try another name or clear the search.' : '换个关键词或清除搜索条件。'}
              action={<Button variant="secondary" onClick={clear}>{en ? 'Clear search' : '清除筛选'}</Button>} />
          )}
        </>
      )}
    </div>
  )
}
