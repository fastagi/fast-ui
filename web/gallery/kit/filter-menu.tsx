import { defineKit } from '../kit'
import { FilterMenuExample } from '../examples/filter-menu'
import code from '../examples/filter-menu.tsx?raw'

export default defineKit({
  slug: 'filter-menu',
  name: 'FilterMenu',
  title: '筛选菜单',
  summary: '按分组勾选多个筛选条件，已选的条件显示在顶部，可以单独移除或全部清除。',
  render: () => <FilterMenuExample />,
  code,
})
