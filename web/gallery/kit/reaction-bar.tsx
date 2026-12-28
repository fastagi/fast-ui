import { defineKit } from '../kit'
import { ReactionBarExample } from '../examples/reaction-bar'
import code from '../examples/reaction-bar.tsx?raw'

export default defineKit({
  slug: 'reaction-bar',
  name: 'ReactionBar',
  title: '互动栏',
  summary: '点赞、评论、转发和分享排成一行，点一下图标会弹起，数字会滚动变化。',
  render: () => <ReactionBarExample />,
  code,
})
