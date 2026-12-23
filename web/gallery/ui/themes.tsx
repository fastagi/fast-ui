import { Check, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { AgentCard } from '@/components/fastui/agent-card'
import { Button } from '@/components/fastui/button'
import { Composer } from '@/components/fastui/composer'
import { DecisionCard } from '@/components/fastui/decision-card'
import { Field, Input } from '@/components/fastui/field'
import { Message } from '@/components/fastui/message'
import { RunTimeline } from '@/components/fastui/run-timeline'
import { Tabs } from '@/components/fastui/tabs'
import { setLook, themes, useLook } from '../look'
import { themesNote } from '../pages'
import { Code } from './code'

/** The same pieces in every theme, so only the theme differs. */
function Scene() {
  const [text, setText] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="示例" fill items={[{ value: 'chat', label: '对话' }, { value: 'diff', label: '改动', count: 3 }, { value: 'check', label: '验收' }].map((item) => ({ ...item, content: null }))} className="[&>[role=tabpanel]]:hidden" />
      <Message author="person" text="刷新后完成状态丢了，修一下" />
      <Message author="agent" name="前端员工" time="10:25" text="找到了，要装一个小依赖来保存状态。" />
      <DecisionCard icon={<KeyRound aria-hidden />} kind="前端员工，权限申请" title="允许安装 zustand？" context="只加到 shift-notes 这个项目。" actions={[{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' }, { id: 'deny', label: '拒绝', outcome: 'rejected', result: '已拒绝' }]} onCommit={() => {}} />
      <RunTimeline title="执行过程" status="running" steps={[{ id: 'read', title: '读取代码', status: 'done', durationMs: 48_000 }, { id: 'edit', title: '修改 notes.ts', status: 'active' }, { id: 'test', title: '运行测试', status: 'pending' }]} />
      <AgentCard name="测试员工" role="写测试、跑验收" status="working" task="补刷新后的测试" used={2} capacity={4} />
      <Field label="分支" hint="用英文和斜杠。"><Input defaultValue="feat/reload" /></Field>
      <Composer value={text} onValueChange={setText} onSend={() => setText('')} placeholder="继续补充" />
    </div>
  )
}

export function Themes() {
  const look = useLook()
  return (
    <>
      <h1 className="text-[20px] font-medium leading-7 tracking-[-0.01em]">主题</h1>
      <p className="mt-0.5 max-w-[46em] text-[13px] leading-5 text-[var(--fu-ink-2)]">三套主题的圆角、字号、行距、边框和颜色都不同，组件代码完全一样。右上角可以切换深色。</p>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-3">
        {themes.map((theme) => (
          <section key={theme.id} data-fu-theme={theme.id} aria-labelledby={`theme-${theme.id}`} className="overflow-hidden rounded-[14px] bg-[var(--fu-bg)] text-[var(--fu-ink)] shadow-[0_0_0_1px_var(--fu-line)]">
            <div className="flex items-start gap-3 border-b border-[var(--fu-line)] bg-[var(--fu-side)] p-4 lg:min-h-[108px]">
              <div className="min-w-0 flex-1">
                <h2 id={`theme-${theme.id}`} className="text-[15px] font-medium leading-6">{theme.title}<span className="ml-1.5 text-[13px] font-normal text-[var(--fu-ink-3)]">{theme.id}</span></h2>
                <p className="mt-0.5 text-[12px] leading-[18px] text-[var(--fu-ink-2)]">{theme.description}</p>
              </div>
              <Button variant={look.theme === theme.id ? 'ghost' : 'primary'} aria-pressed={look.theme === theme.id} icon={look.theme === theme.id && <Check aria-hidden className="size-3.5" />} onClick={() => setLook({ theme: theme.id })}>{look.theme === theme.id ? '使用中' : '全站试用'}</Button>
            </div>
            <div className="p-4"><Scene /></div>
          </section>
        ))}
      </div>
      <section className="mt-12 max-w-[680px]">
        <h2 className="text-[15px] font-medium leading-6">怎么用</h2>
        <p className="mb-3 mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">写在 html 标签上管整站，写在任意一块上只管那一块。菜单和弹窗始终跟随 html 上的主题。</p>
        <Code code={themesNote} file="layout.tsx" />
      </section>
    </>
  )
}
