import { Example } from '../examples/ghosted-chat'
import code from '../examples/ghosted-chat.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'ghosted-chat',
  name: 'GhostedChat',
  title: '等待回复',
  summary: '用错落的消息表示对话暂时没有回复。',
  thumb: (en) => <div className="w-[254px]"><Example en={en} /></div>,
  render: (en) => <Example en={en} />,
  code,
})
