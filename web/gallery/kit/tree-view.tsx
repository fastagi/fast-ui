import { defineKit } from '../kit'
import { TreeViewExample } from '../examples/tree-view'
import code from '../examples/tree-view.tsx?raw'

export default defineKit({
  slug: 'tree-view',
  name: 'TreeView',
  title: '树形列表',
  summary: '按层级展示文件夹和文件，可以展开、收起、选中，并支持完整的键盘操作。',
  render: () => <TreeViewExample />,
  code,
})
