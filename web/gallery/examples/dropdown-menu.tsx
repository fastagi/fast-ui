'use client'

import { Archive, ArrowDownUp, ChevronDown, CircleHelp, Columns3, Copy, Ellipsis, Folder, FolderGit2, Languages, Palette, RotateCcw, Settings, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/kit/button-clean'
import { DropdownMenu } from '@/components/kit/dropdown-menu-clean'
import { IconButton } from '@/components/kit/icon-button-clean'

const folders = ['支付服务', '管理后台', '归档任务']
const sorts = ['最近更新', '优先级', '创建时间']
const columns = ['负责人', '分支', '耗时', '花费']
const languages = ['简体中文', 'English', '日本語']
const looks = ['跟随系统', '浅色', '深色']

export function DropdownMenuExample() {
  const [runs, setRuns] = useState(1)
  const [deleted, setDeleted] = useState(false)
  const [copies, setCopies] = useState(0)
  const [notice, setNotice] = useState('')
  const [folder, setFolder] = useState(folders[0])
  const [sort, setSort] = useState(sorts[0])
  const [shown, setShown] = useState(['负责人', '分支'])
  const [language, setLanguage] = useState(languages[0])
  const [look, setLook] = useState(looks[0])
  return (
    <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
      <DropdownMenu
        aria-label="任务操作"
        items={[
          { label: '重新运行', icon: <RotateCcw />, disabled: deleted, onSelect: () => { setRuns(runs + 1); setNotice('已重新运行示例任务') } },
          { label: '复制任务', icon: <Copy />, disabled: deleted, onSelect: () => { setCopies(copies + 1); setNotice('副本已添加到当前文件夹') } },
          {
            label: '移动到', disabled: deleted,
            icon: <Folder />,
            divider: true,
            submenu: folders.map((name) => ({ label: name, icon: <FolderGit2 />, checked: name === folder, onSelect: () => { setFolder(name); setNotice('任务已移到' + name) } })),
          },
          { label: '归档', description: '任务运行时不能归档', icon: <Archive />, disabled: true },
          { label: deleted ? '撤销删除' : '删除任务', icon: deleted ? <RotateCcw /> : <Trash2 />, danger: !deleted, divider: true,
            onSelect: () => { setDeleted(!deleted); setNotice(deleted ? '已恢复本地任务' : '已移除示例任务，可在菜单中撤销') } },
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
          onSelect: () => {
            setNotice('')
            setShown((list) => (list.includes(label) ? list.filter((x) => x !== label) : [...list, label]))
          },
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
          { label: '工作区设置', icon: <Settings />, divider: true, onSelect: () => setNotice('平台工程组 · ' + language + ' · ' + look) },
          { label: '语言', icon: <Languages />, submenu: languages.map((label) => ({ label, checked: label === language, onSelect: () => { setLanguage(label); setNotice('示例偏好语言 · ' + label) } })) },
          { label: '外观', icon: <Palette />, submenu: looks.map((label) => ({ label, checked: label === look, onSelect: () => { setLook(label); setNotice('示例外观偏好 · ' + label) } })) },
          { label: '帮助', icon: <CircleHelp />, onSelect: () => setNotice('用方向键选择操作，Esc 关闭菜单。') },
        ]}
        trigger={({ triggerProps }) => <Button variant="ghost" iconRight={<ChevronDown />} {...triggerProps}>平台工程组</Button>}
      />
      <div role="status" className="mt-2 w-full text-center text-sm text-[var(--fu-ink-2)]">
        <p>{deleted ? '任务已移除' : folder + ' · 运行 ' + runs + ' 次'} · {copies} 个副本</p>
        <p className="mt-1 min-h-5">{notice || (shown.join(' · ') || '未显示任何列')}</p>
      </div>
    </div>
  )
}
