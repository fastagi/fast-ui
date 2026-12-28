import { DecisionInbox } from '@/components/kit/decision-inbox-clean'
import { defineKit } from '../kit'
import { DecisionInboxExample } from '../examples/decision-inbox'
import code from '../examples/decision-inbox.tsx?raw'

export default defineKit({
  slug: 'decision-inbox',
  name: 'DecisionInbox',
  title: '待决定事项',
  summary: '列出等你决定的事，每件两个快捷回答，答完先显示确认再收起，并自动展开下一件。',
  thumb: () => <DecisionInbox decisions={[{ id: 'release', title: '将改动部署到生产环境？', detail: '128 条测试通过', primary: '部署', secondary: '再等等' }]} />,
  render: () => <DecisionInboxExample />,
  code,
})
