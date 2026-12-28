import { ListFilter, Pin, Plus, Search } from 'lucide-react'
import { IconButton } from '@/components/kit/icon-button-clean'
import { defineKit } from '../kit'
import { IconButtonExample } from '../examples/icon-button'
import code from '../examples/icon-button.tsx?raw'

export default defineKit({
  slug: 'icon-button',
  name: 'IconButton',
  title: '图标按钮',
  summary: '只有图标的方形按钮，有三种样式和两种大小，可以当开关用，名称显示在悬停提示里。',
  thumb: () => <div className="flex gap-3"><IconButton variant="secondary" icon={<Search />} label="搜索" /><IconButton variant="secondary" icon={<ListFilter />} label="筛选" /><IconButton variant="secondary" icon={<Pin />} pressed label="置顶" /><IconButton variant="primary" icon={<Plus />} label="新建" /></div>,
  render: () => <IconButtonExample />,
  code,
})
