import { CalendarClock, Plus, SearchX } from 'lucide-react'
import { Button } from '@/components/affectui/button-clean'
import { EmptyState } from '@/components/affectui/empty-state-clean'
import { defineOriginal } from '../originals'

function Demo() {
  return (
    <div className="flex w-[520px] max-w-full flex-col gap-4">
      <EmptyState
        icon={<CalendarClock />}
        title="还没有定时任务"
        text="让智能体按时重复的工作会出现在这里，并显示下一次运行时间。"
        action={<Button variant="secondary" size="sm" icon={<Plus />}>新建定时任务</Button>}
      />
      <EmptyState
        bare
        icon={<SearchX />}
        title="没有符合条件的运行记录"
        text="换个关键词，或者清除筛选后再看。"
        action={
          <>
            <Button variant="secondary" size="sm">清除筛选</Button>
            <Button variant="ghost" size="sm">查看全部</Button>
          </>
        }
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'empty-state',
  name: 'EmptyState',
  title: '空状态',
  summary: '列表或面板还没有内容时，说明这里会出现什么，并给出第一步操作。',
  render: () => <Demo />,
  code: `import { CalendarClock, Plus } from 'lucide-react'
import { Button } from '@/components/affectui/button-clean'
import { EmptyState } from '@/components/affectui/empty-state-clean'

export function Example() {
  return (
    <EmptyState
      icon={<CalendarClock />}
      title="还没有定时任务"
      text="让智能体按时重复的工作会出现在这里，并显示下一次运行时间。"
      action={<Button variant="secondary" size="sm" icon={<Plus />}>新建定时任务</Button>}
    />
  )
}`,
})
