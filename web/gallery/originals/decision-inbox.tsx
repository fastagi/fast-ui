import { DecisionInbox } from '@/components/affectui/decision-inbox-clean'
import { defineOriginal } from '../originals'

export default defineOriginal({
  slug: 'decision-inbox',
  name: 'DecisionInbox',
  title: '待决定事项',
  summary: '列出等你决定的事，每件两个快捷回答，答完先显示确认再收起，并自动展开下一件。',
  render: () => (
    <div className="flex w-[420px] max-w-full justify-center">
      <DecisionInbox
        decisions={[
          { id: 'deploy', title: '把登录接口的改动部署到生产环境？', detail: '128 条测试通过 · 预览环境已运行 2 小时', primary: '部署', secondary: '再等等' },
          { id: 'migrate', title: '允许智能体修改订单表结构？', detail: '新增 1 个字段 · 不影响现有数据', primary: '允许', secondary: '先看脚本' },
          { id: 'flags', title: '删除 6 个过期的功能开关？', detail: '最近 90 天没有被读取', primary: '删除', secondary: '保留', collapsed: true },
          { id: 'retry', title: '重新运行失败的夜间测试？', detail: '3 条超时 · 预计 12 分钟', primary: '重新运行', secondary: '忽略', collapsed: true },
        ]}
      />
    </div>
  ),
  code: `import { DecisionInbox, type Decision } from '@/components/affectui/decision-inbox-clean'

const decisions: Decision[] = [
  {
    id: 'deploy',
    title: '把登录接口的改动部署到生产环境？',
    detail: '128 条测试通过 · 预览环境已运行 2 小时',
    primary: '部署',
    secondary: '再等等',
  },
  {
    id: 'flags',
    title: '删除 6 个过期的功能开关？',
    detail: '最近 90 天没有被读取',
    primary: '删除',
    secondary: '保留',
    collapsed: true,
  },
]

export function Example() {
  return <DecisionInbox decisions={decisions} onDecide={(decision, answer) => console.log(decision.id, answer)} />
}`,
})
