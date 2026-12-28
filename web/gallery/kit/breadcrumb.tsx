import { Folder } from 'lucide-react'
import { Breadcrumb } from '@/components/kit/breadcrumb-clean'
import { defineKit } from '../kit'
import { BreadcrumbExample } from '../examples/breadcrumb'
import code from '../examples/breadcrumb.tsx?raw'

export default defineKit({
  slug: 'breadcrumb',
  name: 'Breadcrumb',
  title: '面包屑',
  summary: '显示当前页面在哪一层，点前面的名字就能回去，层级太多时中间几层收进省略号菜单。',
  thumb: () => <Breadcrumb aria-label="文件位置" separator="chevron" items={[{ label: "项目", icon: <Folder /> }, { label: "组件" }, { label: "日期选择" }]} />,
  render: () => <BreadcrumbExample />,
  code,
})
