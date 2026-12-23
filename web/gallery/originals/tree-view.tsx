import { FileCode, FileText, Folder, FolderOpen, Lock } from 'lucide-react'
import { useState } from 'react'
import { TreeView, type TreeNode } from '@/components/affectui/tree-view-clean'
import { defineOriginal } from '../originals'

const folder = { icon: <Folder size={16} />, openIcon: <FolderOpen size={16} /> }
const code = <FileCode size={16} />
const text = <FileText size={16} />

const files: TreeNode[] = [
  {
    id: 'src', label: 'src', ...folder, children: [
      {
        id: 'src/login', label: 'login', ...folder, meta: '3 处改动', children: [
          { id: 'src/login/page', label: 'login-page.tsx', icon: code, meta: '+18' },
          { id: 'src/login/form', label: 'login-form.tsx', icon: code, meta: '+6' },
          { id: 'src/login/style', label: 'login.css', icon: code, meta: '+4' },
        ],
      },
      { id: 'src/tasks', label: 'tasks', ...folder, children: [{ id: 'src/tasks/list', label: 'task-list.tsx', icon: code }] },
      { id: 'src/app', label: 'app.tsx', icon: code },
    ],
  },
  {
    id: 'reports', label: '运行报告', ...folder, children: [
      { id: 'reports/review', label: '登录页修改与代码审查结论.md', icon: text, meta: '12 KB' },
      { id: 'reports/tests', label: '测试结果.md', icon: text, meta: '3 KB' },
    ],
  },
  { id: 'screenshots', label: '截图', ...folder, children: [] },
  { id: 'secrets', label: '部署密钥', icon: <Lock size={16} />, meta: '无权限', disabled: true },
  { id: 'readme', label: '项目说明.md', icon: text, meta: '2 KB' },
]

function Demo() {
  const [selected, setSelected] = useState<string | null>('src/login/page')
  return (
    <div className="w-[320px] max-w-full">
      <TreeView
        aria-label="工作区文件"
        items={files}
        defaultExpanded={['src', 'src/login', 'screenshots']}
        selected={selected}
        onSelect={(id) => setSelected(id)}
        emptyText="还没有文件"
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'tree-view',
  name: 'TreeView',
  title: '树形列表',
  summary: '按层级展示文件夹和文件，可以展开、收起、选中，并支持完整的键盘操作。',
  render: () => <Demo />,
  code: `import { FileCode, Folder, FolderOpen } from 'lucide-react'
import { useState } from 'react'
import { TreeView, type TreeNode } from '@/components/affectui/tree-view-clean'

const files: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    icon: <Folder size={16} />,
    openIcon: <FolderOpen size={16} />,
    children: [
      { id: 'src/login', label: 'login-page.tsx', icon: <FileCode size={16} />, meta: '+18' },
      { id: 'src/app', label: 'app.tsx', icon: <FileCode size={16} /> },
    ],
  },
  { id: 'screenshots', label: '截图', icon: <Folder size={16} />, openIcon: <FolderOpen size={16} />, children: [] },
]

export function Example() {
  const [selected, setSelected] = useState<string | null>('src/login')

  return (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <TreeView
        aria-label="工作区文件"
        items={files}
        defaultExpanded={['src']}
        selected={selected}
        onSelect={(id) => setSelected(id)}
        emptyText="还没有文件"
      />
    </div>
  )
}`,
})
