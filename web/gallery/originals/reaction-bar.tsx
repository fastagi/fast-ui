import { ReactionBar } from '@/components/affectui/reaction-bar-clean'
import { defineOriginal } from '../originals'

export default defineOriginal({
  slug: 'reaction-bar',
  name: 'ReactionBar',
  title: '互动栏',
  summary: '点赞、评论、转发和分享排成一行，点一下图标会弹起，数字会滚动变化。',
  render: () => (
    <div className="flex flex-col items-center gap-5">
      <ReactionBar reactions={{ like: { count: 128, active: true }, comment: { count: 24 }, repost: { count: 9 }, share: { count: 1249 } }} />
      <ReactionBar actions={['like', 'comment']} reactions={{ like: { count: 99 }, comment: { count: 0 } }} />
    </div>
  ),
  code: `import { ReactionBar } from '@/components/affectui/reaction-bar-clean'

export function Example() {
  return (
    <ReactionBar
      actions={['like', 'comment', 'share']}
      reactions={{ like: { count: 128, active: true }, comment: { count: 24 }, share: { count: 9 } }}
      onReact={(key, state) => console.log(key, state.count, state.active)}
    />
  )
}`,
})
