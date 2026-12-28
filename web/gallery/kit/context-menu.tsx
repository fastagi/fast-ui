import { defineKit } from '../kit'
import { ContextMenuExample } from '../examples/context-menu'
import code from '../examples/context-menu.tsx?raw'

export default defineKit({
  slug: 'context-menu',
  name: 'ContextMenu',
  title: '右键菜单',
  summary: '在指针位置打开的菜单，触屏上长按，支持图标、快捷键提示、勾选、子菜单和红色危险项。',
  render: () => <ContextMenuExample />,
  code,
})
