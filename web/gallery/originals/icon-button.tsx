import { Bell, Bookmark, Copy, Ellipsis, ListFilter, PanelRight, Pin, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/components/affectui/icon-button-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [pinned, setPinned] = useState(true)
  const [panel, setPanel] = useState(false)
  const [saved, setSaved] = useState(false)
  const [notify, setNotify] = useState(false)
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-1.5">
        <IconButton variant="secondary" icon={<Search />} label="搜索任务" />
        <IconButton variant="secondary" icon={<ListFilter />} label="筛选" />
        <IconButton variant="secondary" icon={<Pin />} label="只看置顶任务" pressed={pinned} onClick={() => setPinned(!pinned)} />
        <IconButton variant="secondary" icon={<PanelRight />} label="侧边面板" pressed={panel} onClick={() => setPanel(!panel)} />
        <IconButton variant="primary" icon={<Plus />} label="新建任务" />
      </div>
      <div className="flex gap-1">
        <IconButton icon={<Copy />} label="复制结果" />
        <IconButton icon={<RotateCcw />} label="重新运行" />
        <IconButton icon={<Bookmark />} label="收藏" pressed={saved} onClick={() => setSaved(!saved)} />
        <IconButton icon={<Ellipsis />} label="更多操作" />
        <IconButton icon={<Trash2 />} label="删除，任务运行时不可用" disabled />
      </div>
      <div className="flex gap-1">
        <IconButton size="sm" icon={<Copy />} label="复制日志" />
        <IconButton size="sm" icon={<Bell />} label="任务完成时提醒" pressed={notify} onClick={() => setNotify(!notify)} />
        <IconButton size="sm" variant="secondary" icon={<ListFilter />} label="筛选日志" />
        <IconButton size="sm" variant="primary" icon={<Plus />} label="添加步骤" />
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'icon-button',
  name: 'IconButton',
  title: '图标按钮',
  summary: '只有图标的方形按钮，有三种样式和两种大小，可以当开关用，名称显示在悬停提示里。',
  render: () => <Demo />,
  code: `import { ListFilter, Pin, Plus } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/components/affectui/icon-button-clean'

export function Example() {
  const [pinned, setPinned] = useState(false)
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <IconButton icon={<ListFilter />} label="筛选" />
      <IconButton variant="secondary" icon={<Pin />} label="只看置顶任务" pressed={pinned} onClick={() => setPinned(!pinned)} />
      <IconButton variant="primary" icon={<Plus />} label="新建任务" />
    </div>
  )
}`,
})
