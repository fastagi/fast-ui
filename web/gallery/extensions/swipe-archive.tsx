import { SwipeArchive } from '@/components/fastui/interaction'

export function Example({ en = false } = {}) {
  return (
    <SwipeArchive
      title={en ? 'Design review' : '设计评审'}
      subtitle={en ? 'Inbox · 2 min ago' : '收件箱 · 2 分钟前'}
      labels={
        en
          ? { reveal: 'Show actions', archive: 'Archive', undo: 'Undo', archived: 'Archived' }
          : { reveal: '归档操作', archive: '归档', undo: '撤销', archived: '已归档' }
      }
    />
  )
}
