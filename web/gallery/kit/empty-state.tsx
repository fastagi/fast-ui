import { CalendarClock, Plus } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { EmptyState } from '@/components/kit/empty-state-clean'
import { ScheduleExample } from '../examples/empty-state'
import code from '../examples/empty-state.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'empty-state',
  name: 'EmptyState',
  title: '空状态',
  summary: '创建一条演示任务，再搜索其他名称，比较首次使用和无匹配结果两种状态。',
  thumb: (en) => <EmptyState bare icon={<CalendarClock />} title={en ? 'No scheduled tasks' : '还没有定时任务'} action={<Button size="sm" icon={<Plus />}>{en ? 'New task' : '新建任务'}</Button>} />,
  render: (en) => <ScheduleExample en={en} />,
  code,
})
