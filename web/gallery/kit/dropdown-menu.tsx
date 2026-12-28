import { defineKit } from '../kit'
import { DropdownMenuExample } from '../examples/dropdown-menu'
import code from '../examples/dropdown-menu.tsx?raw'

export default defineKit({
  slug: 'dropdown-menu',
  name: 'DropdownMenu',
  title: '下拉菜单',
  summary: '点按钮后展开一组操作或选项，支持图标、快捷键、勾选、子菜单和完整的键盘操作。',
  render: () => <DropdownMenuExample />,
  code,
})
