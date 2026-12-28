import { defineKit } from '../kit'
import { MessageActionsExample } from '../examples/message-actions'
import code from '../examples/message-actions.tsx?raw'

export default defineKit({
  slug: 'message-actions',
  name: 'MessageActions',
  title: '消息操作',
  summary: '放在智能体回答下面的一排按钮，可以复制、重新生成、切换版本、评价和朗读。',
  render: () => <MessageActionsExample />,
  code,
})
