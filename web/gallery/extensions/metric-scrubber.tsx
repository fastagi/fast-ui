import { MetricScrubber } from '@/components/fastui/interaction'

export function Example({ en = false } = {}) {
  const points = [18, 24, 16, 27, 34, 41, 38, 28, 21, 34, 41, 39, 47, 51, 36, 26, 38, 48, 57, 51, 41, 48, 36, 42].map(
    (value, hour) => ({ value, label: String(hour).padStart(2, '0') + ':00' }),
  )
  return <MetricScrubber label={en ? 'Tasks completed' : '已完成任务'} points={points} />
}
