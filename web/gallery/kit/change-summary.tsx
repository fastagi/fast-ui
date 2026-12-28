import { ChangeSummary } from '@/components/kit/change-summary-clean'
import { defineKit } from '../kit'
import { ChangeSummaryExample } from '../examples/change-summary'
import code from '../examples/change-summary.tsx?raw'

export default defineKit({
  slug: 'change-summary',
  name: 'ChangeSummary',
  title: '变化摘要',
  summary: '一行一个指标，用文字和带颜色的箭头说明和上次相比变了什么。',
  thumb: () => <ChangeSummary title="本周变化" period="对比上周" changes={[{ label: '完成的任务', change: '增加 18%，共 236 个', tone: 'good' }, { label: '部署失败', change: '增加 3 次，共 9 次', tone: 'bad' }]} />,
  render: () => <ChangeSummaryExample />,
  code,
})
