import { defineKit } from '../kit'
import { NotificationStackExample } from '../examples/notification-stack'
import code from '../examples/notification-stack.tsx?raw'

export default defineKit({
  slug: 'notification-stack',
  name: 'NotificationStack',
  title: '通知堆叠',
  summary: '几条通知叠在一起，关掉最前面的一条，下一条就会补上来。',
  render: () => <NotificationStackExample />,
  code,
})
