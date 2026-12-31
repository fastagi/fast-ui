import { useState } from 'react'
import { BookmarkAction } from '@/components/fastui/interaction'

export function Example({ en = false } = {}) {
  const [saved, setSaved] = useState(false)
  return <BookmarkAction label={en ? 'Bookmark' : '收藏设计'} saved={saved} onChange={setSaved} />
}
