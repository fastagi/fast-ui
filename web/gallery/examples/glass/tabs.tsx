'use client'

import { GlassBackdrop, type GlassBackdropTone, GlassTabs } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  return <GlassBackdrop tone={tone}>
    <GlassTabs label={en ? 'Task view' : '任务视图'} items={[
      { value: 'all', label: en ? 'All' : '全部', content: en ? '12 tasks' : '共 12 项任务' },
      { value: 'running', label: en ? 'Active' : '执行中', content: en ? '3 active tasks' : '3 项任务正在执行' },
      { value: 'done', label: en ? 'Done' : '已完成', content: en ? '9 completed tasks' : '9 项任务已交付' },
    ]} />
  </GlassBackdrop>
}
