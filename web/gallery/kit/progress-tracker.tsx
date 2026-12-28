import { defineKit } from '../kit'
import { ProgressTrackerExample } from '../examples/progress-tracker'
import code from '../examples/progress-tracker.tsx?raw'

export default defineKit({
  slug: 'progress-tracker',
  name: 'ProgressTracker',
  title: '步骤清单',
  summary: '带进度条的上手清单，勾选时会画出对勾，也可以自动演示，点一下就停。',
  render: () => <ProgressTrackerExample />,
  code,
})
