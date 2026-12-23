import { useState } from 'react'
import { AppsIcon, DocsIcon, LanguageIcon, LogoutIcon, ProfileMenu, SettingsIcon } from '@/components/affectui/profile-menu-clean'
import { defineOriginal } from '../originals'

const steps = ['连接代码仓库', '设置通知方式', '邀请一位评审人', '选择默认环境', '运行第一个任务']

function Demo() {
  const [done, setDone] = useState(2)
  const [chinese, setChinese] = useState(true)
  const [seen, setSeen] = useState(false)
  return (
    <div className="flex w-[260px] max-w-full justify-center">
      <ProfileMenu
        name="林小满"
        email="xiaoman@example.com"
        items={[
          { id: 'settings', label: '账号设置', icon: <SettingsIcon /> },
          { id: 'language', label: chinese ? '语言：简体中文' : '语言：English', icon: <LanguageIcon />, onSelect: () => setChinese(!chinese) },
          { id: 'docs', label: '使用文档', icon: <DocsIcon /> },
          { id: 'apps', label: '已连接的工具', icon: <AppsIcon />, badge: seen ? undefined : '新', onSelect: () => setSeen(true) },
          { id: 'logout', label: '退出登录', icon: <LogoutIcon /> },
        ]}
        setup={{ done, total: steps.length, next: steps[done], onContinue: () => setDone(done + 1) }}
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'profile-menu',
  name: 'ProfileMenu',
  title: '账号菜单',
  summary: '显示当前账号、常用操作和资料设置进度，点下一步会继续推进。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { LogoutIcon, ProfileMenu, SettingsIcon } from '@/components/affectui/profile-menu-clean'

const steps = ['连接代码仓库', '设置通知方式', '邀请一位评审人']

export function Example() {
  const [done, setDone] = useState(1)
  return (
    <ProfileMenu
      name="林小满"
      email="xiaoman@example.com"
      items={[
        { id: 'settings', label: '账号设置', icon: <SettingsIcon />, onSelect: () => console.log('打开设置') },
        { id: 'logout', label: '退出登录', icon: <LogoutIcon />, onSelect: () => console.log('退出登录') },
      ]}
      setup={{ done, total: steps.length, next: steps[done], onContinue: () => setDone(done + 1) }}
    />
  )
}`,
})
