'use client'

import { useState } from 'react'
import { ReactionBar, type ReactionBarProps } from '@/components/kit/reaction-bar-clean'

export function ReactionBarExample() {
  const [note, setNote] = useState('')
  const record: ReactionBarProps['onReact'] = (action, state) => {
    const labels = { like: '点赞', comment: '评论', repost: '转发', share: '分享' }
    setNote('本地演示 · ' + labels[action] + ' ' + state.count)
  }
  return (
    <div className="flex max-w-full flex-col items-center gap-5">
      <ReactionBar onReact={record} reactions={{ like: { count: 128, active: true }, comment: { count: 24 }, repost: { count: 9 }, share: { count: 1249 } }} />
      <ReactionBar onReact={record} actions={['like', 'comment']} reactions={{ like: { count: 99 }, comment: { count: 0 } }} />
      <p className="min-h-5 text-sm" role="status">{note}</p>
    </div>
  )
}
