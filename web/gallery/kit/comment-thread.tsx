import { defineKit } from '../kit'
import { CommentThreadExample } from '../examples/comment-thread'
import code from '../examples/comment-thread.tsx?raw'

export default defineKit({
  slug: 'comment-thread',
  name: 'CommentThread',
  title: '评论对话',
  summary: '一条评论和它的回复，回复里写上 @审查助手 就会得到回答，做过的事可以展开看。',
  render: () => <CommentThreadExample />,
  code,
})
