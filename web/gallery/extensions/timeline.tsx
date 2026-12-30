import { Timeline } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return (
    <Timeline
      items={[
        { time: '09:14', title: en ? 'Task created' : '创建任务' },
        { time: '09:18', title: en ? 'Code checks' : '代码检查', detail: '24 / 24' },
        { time: '09:22', title: en ? 'Awaiting review' : '等待审核' },
      ]}
    />
  )
}
