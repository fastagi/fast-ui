import { ChangeSummary } from '@/components/affectui/change-summary-clean'
import { defineOriginal } from '../originals'

export default defineOriginal({
  slug: 'change-summary',
  name: 'ChangeSummary',
  title: '变化摘要',
  summary: '一行一个指标，用文字和带颜色的箭头说明和上次相比变了什么。',
  render: () => (
    <div className="flex w-[440px] max-w-full justify-center">
      <ChangeSummary
        title="本周变化"
        period="对比上周"
        changes={[
          { label: '完成的任务', change: '增加 18%，共 236 个', tone: 'good' },
          { label: '平均审查时间', change: '从 42 分钟降到 26 分钟', tone: 'good', direction: 'down' },
          { label: '部署失败', change: '增加 3 次，共 9 次', tone: 'bad', direction: 'up' },
          { label: '测试覆盖率', change: '从 84% 降到 81%', tone: 'bad' },
          { label: '运行中的智能体', change: '保持 12 个', tone: 'neutral' },
        ]}
      />
    </div>
  ),
  code: `import { ChangeSummary, type MetricChange } from '@/components/affectui/change-summary-clean'

const changes: MetricChange[] = [
  { label: '完成的任务', change: '增加 18%，共 236 个', tone: 'good' },
  { label: '平均审查时间', change: '从 42 分钟降到 26 分钟', tone: 'good', direction: 'down' },
  { label: '部署失败', change: '增加 3 次，共 9 次', tone: 'bad', direction: 'up' },
  { label: '运行中的智能体', change: '保持 12 个', tone: 'neutral' },
]

export function Example() {
  return <ChangeSummary title="本周变化" period="对比上周" changes={changes} />
}`,
})
