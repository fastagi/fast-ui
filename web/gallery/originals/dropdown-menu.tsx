import { Archive, ArrowDownUp, ChevronDown, CircleHelp, Columns3, Copy, Ellipsis, Folder, FolderGit2, Languages, Link2, LogOut, Palette, Pencil, RotateCcw, Settings, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { DropdownMenu } from '@/components/affectui/dropdown-menu-clean'
import { IconButton } from '@/components/affectui/icon-button-clean'
import { defineOriginal } from '../originals'

const folders = ['支付服务', '管理后台', '归档任务']
const sorts = ['最近更新', '优先级', '创建时间']
const columns = ['负责人', '分支', '耗时', '花费']
const languages = ['简体中文', 'English', '日本語']
const looks = ['跟随系统', '浅色', '深色']

function Demo() {
  const [folder, setFolder] = useState(folders[0])
  const [sort, setSort] = useState(sorts[0])
  const [shown, setShown] = useState(['负责人', '分支'])
  const [language, setLanguage] = useState(languages[0])
  const [look, setLook] = useState(looks[0])
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <DropdownMenu
        aria-label="任务操作"
        items={[
          { label: '重新运行', icon: <RotateCcw />, shortcut: '⌘R' },
          { label: '重命名', icon: <Pencil />, shortcut: 'F2' },
          { label: '复制任务', icon: <Copy />, shortcut: '⌘D' },
          { label: '复制链接', icon: <Link2 /> },
          {
            label: '移动到',
            icon: <Folder />,
            divider: true,
            submenu: folders.map((name) => ({ label: name, icon: <FolderGit2 />, checked: name === folder, onSelect: () => setFolder(name) })),
          },
          { label: '归档', description: '任务运行时不能归档', icon: <Archive />, disabled: true },
          { label: '删除任务', icon: <Trash2 />, danger: true, divider: true, shortcut: '⌘⌫' },
        ]}
        trigger={({ triggerProps }) => <IconButton variant="secondary" icon={<Ellipsis />} label="任务操作" {...triggerProps} />}
      />
      <DropdownMenu
        title="排序方式"
        items={sorts.map((label) => ({ label, checked: label === sort, onSelect: () => setSort(label) }))}
        trigger={({ triggerProps }) => <Button variant="secondary" icon={<ArrowDownUp />} {...triggerProps}>{sort}</Button>}
      />
      <DropdownMenu
        title="显示的列"
        items={columns.map((label) => ({
          label,
          type: 'checkbox' as const,
          keepOpen: true,
          checked: shown.includes(label),
          onSelect: () => setShown((list) => (list.includes(label) ? list.filter((x) => x !== label) : [...list, label])),
        }))}
        trigger={({ triggerProps }) => <Button variant="secondary" icon={<Columns3 />} {...triggerProps}>{`${shown.length} 列`}</Button>}
      />
      <DropdownMenu
        align="end"
        width={220}
        aria-label="工作区菜单"
        header={
          <div className="px-2 pb-2 pt-1 text-[13px] leading-5">
            <div className="font-medium">平台工程组</div>
            <div className="text-[12px] leading-4 opacity-60">platform@example.com</div>
          </div>
        }
        items={[
          { label: '工作区设置', icon: <Settings />, shortcut: '⌘,', divider: true },
          { label: '语言', icon: <Languages />, submenu: languages.map((label) => ({ label, checked: label === language, onSelect: () => setLanguage(label) })) },
          { label: '外观', icon: <Palette />, submenu: looks.map((label) => ({ label, checked: label === look, onSelect: () => setLook(label) })) },
          { label: '帮助', icon: <CircleHelp /> },
          { label: '退出登录', icon: <LogOut />, divider: true },
        ]}
        trigger={({ triggerProps }) => <Button variant="ghost" iconRight={<ChevronDown />} {...triggerProps}>平台工程组</Button>}
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'dropdown-menu',
  name: 'DropdownMenu',
  title: '下拉菜单',
  summary: '点按钮后展开一组操作或选项，支持图标、快捷键、勾选、子菜单和完整的键盘操作。',
  render: () => <Demo />,
  code: `import { Copy, Folder, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { DropdownMenu } from '@/components/affectui/dropdown-menu-clean'

const folders = ['支付服务', '管理后台', '归档任务']

export function Example() {
  const [folder, setFolder] = useState(folders[0])
  return (
    <DropdownMenu
      items={[
        { label: '重新运行', icon: <RotateCcw />, shortcut: '⌘R', onSelect: () => console.log('重新运行') },
        { label: '复制任务', icon: <Copy />, onSelect: () => console.log('复制任务') },
        {
          label: '移动到',
          icon: <Folder />,
          divider: true,
          submenu: folders.map((name) => ({ label: name, checked: name === folder, onSelect: () => setFolder(name) })),
        },
        { label: '删除任务', icon: <Trash2 />, danger: true, divider: true, onSelect: () => console.log('删除任务') },
      ]}
      trigger={({ triggerProps }) => <button type="button" {...triggerProps}>任务操作</button>}
    />
  )
}`,
})
