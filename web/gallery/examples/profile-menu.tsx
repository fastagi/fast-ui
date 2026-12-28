'use client'

import { useEffect, useRef, useState } from 'react'
import { AppsIcon, DocsIcon, LanguageIcon, ProfileMenu, SettingsIcon } from '@/components/kit/profile-menu-clean'

const steps = ['连接代码仓库', '设置通知方式', '邀请一位评审人', '选择默认环境', '运行第一个任务']

export function ProfileMenuExample() {
  const [note, setNote] = useState('')
  const [done, setDone] = useState(2)
  const [chinese, setChinese] = useState(true)
  const [seen, setSeen] = useState(false)
  const result = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (done === steps.length && document.activeElement === document.body) result.current?.focus()
  }, [done])
  return (
    <div className="flex w-[260px] max-w-full flex-col items-center gap-3">
      <ProfileMenu
        name="林小满"
        email="xiaoman@example.com"
        items={[
          { id: 'settings', label: chinese ? '账号设置' : 'Account settings', icon: <SettingsIcon />, onSelect: () => setNote(chinese ? '平台工程组 · 成员' : 'Platform team · Member') },
          { id: 'language', label: chinese ? '语言：简体中文' : 'Language · English', icon: <LanguageIcon />, onSelect: () => { setChinese(!chinese); setNote('') } },
          { id: 'docs', label: chinese ? '使用文档' : 'Guide', icon: <DocsIcon />, onSelect: () => setNote(chinese ? '按下方进度条后的提示逐步完成设置。' : 'Follow the next step below the progress bar.') },
          { id: 'apps', label: chinese ? '已连接的工具' : 'Connections', icon: <AppsIcon />, badge: seen ? undefined : chinese ? '新' : 'New', onSelect: () => { setSeen(true); setNote('GitHub · Slack · Notion') } },
        ]}
        setup={{ done, total: steps.length, next: chinese ? steps[done] : ['Connect a repository', 'Set up notifications', 'Invite a reviewer', 'Choose the default environment', 'Run the first task'][done], onContinue: () => {
          setDone(Math.min(steps.length, done + 1))
          setNote(done + 1 === steps.length ? (chinese ? '设置已完成' : 'Setup complete') : '')
        } }}
      />
      <p ref={result} tabIndex={-1} role="status" className="min-h-5 text-center text-sm">{note}</p>
    </div>
  )
}
