import { Check, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { AgentCard } from '@/components/fastui/agent-card'
import { Button } from '@/components/fastui/button'
import { Composer } from '@/components/fastui/composer'
import { DecisionCard } from '@/components/fastui/decision-card'
import { DiffView } from '@/components/fastui/diff-view'
import { Field, Input } from '@/components/fastui/field'
import { Message } from '@/components/fastui/message'
import { RunTimeline } from '@/components/fastui/run-timeline'
import { Tabs } from '@/components/fastui/tabs'
import { setLook, themes, useLook } from '../look'
import { themesNote } from '../pages'
import { Code } from './code'
import { ThemePanel } from './theme-panel'
import { KitSamples, Samples } from './theme-samples'
import { designCss, isCustomized } from '../theme-design'

/** The same pieces in every theme, so only the theme differs. */
function Scene() {
  const [text, setText] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  return (
    <Tabs label="示例" fill items={[
      { value: 'chat', label: '对话', content: (
        <div className="flex flex-col gap-4">
          <Message author="person" text="刷新后完成状态丢了，修一下" />
          <Message author="agent" name="前端助手" time="10:25" text="找到了，要装一个小依赖来保存状态。" />
          <DecisionCard icon={<KeyRound aria-hidden />} kind="前端助手，权限申请" title="允许安装 zustand？" context="只加到 shift-notes 这个项目。" actions={[{ id: 'allow', label: '允许', outcome: 'approved', result: '已允许安装' }, { id: 'deny', label: '拒绝', outcome: 'rejected', result: '已拒绝' }]} onCommit={() => {}} />
          {messages.map((message, index) => <Message key={index} author="person" text={message} />)}
          <Composer value={text} onValueChange={setText} onSend={(message) => { setMessages([...messages, message]); setText('') }} placeholder="继续补充" />
        </div>
      ) },
      { value: 'diff', label: '改动', count: 1, content: (
        <div className="grid gap-4">
          <Field label="分支" hint="用英文和斜杠。"><Input defaultValue="feat/reload" /></Field>
          <DiffView wrap patch={`--- a/src/notes.ts
+++ b/src/notes.ts
@@ -1 +1,2 @@
-const done = false
+const saved = localStorage.getItem('done')
+const done = saved === 'true'
`} />
        </div>
      ) },
      { value: 'check', label: '验收', content: (
        <div className="grid gap-4">
          <RunTimeline title="执行过程" status="running" steps={[{ id: 'read', title: '读取代码', status: 'done', durationMs: 48_000 }, { id: 'edit', title: '修改 notes.ts', status: 'active' }, { id: 'test', title: '运行测试', status: 'pending' }]} />
          <AgentCard name="测试助手" role="写测试、跑验收" status="working" task="补刷新后的测试" used={2} capacity={4} />
        </div>
      ) },
    ]} />
  )
}

export function Themes() {
  const look = useLook()
  const activePreset = isCustomized(look) ? null : look.theme
  return (
    <>
      <div className="theme-studio">
        <div className="min-w-0">
          <h1 className="gallery-title">主题设计器</h1>
          <p className="mb-5 mt-2 text-sm leading-6 text-[var(--fu-ink-2)]">调整后全站实时预览，设置自动保存在本机。</p>
          <Tabs label="预览场景" items={[
            { value: 'controls', label: '常用组件', content: <Samples /> },
            { value: 'agent', label: 'Agent 对话', content: <div className="mx-auto max-w-[480px]"><Scene /></div> },
            { value: 'kit', label: '通用组件', content: <KitSamples /> },
          ]} className="studio-tabs" />
          <details className="mt-6">
            <summary className="cursor-pointer text-sm font-medium">在项目中使用</summary>
            <p className="my-3 text-[13px] leading-5 text-[var(--fu-ink-2)]">在 fastui.css 之后引入下方样式，在 html 上设置 data-fu-theme="{look.theme}"。切换 dark 类即可更改明暗模式。</p>
            <Code file="theme.css" code={designCss(look)} className="max-h-[380px]" />
          </details>
        </div>
        <aside aria-label="主题设计工具" className="studio-panel"><ThemePanel /></aside>
      </div>
      <details className="mt-7 border-t border-[var(--fu-line)] pt-5">
        <summary className="cursor-pointer text-[15px] font-medium">对比原始预设</summary>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 min-[1000px]:grid-cols-2">
          {themes.map((theme) => (
            <section key={theme.id} data-fu-theme={theme.id} aria-labelledby={`theme-${theme.id}`} className="overflow-hidden rounded-[14px] bg-[var(--fu-bg)] text-[var(--fu-ink)] shadow-[0_0_0_1px_var(--fu-line)]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-[var(--fu-line)] bg-[var(--fu-surface)] p-4">
                <div className="min-w-0 flex-1">
                  <h2 id={`theme-${theme.id}`} className="text-[15px] font-medium leading-6">{theme.title}<span className="ml-1.5 text-[13px] font-normal text-[var(--fu-ink-3)]">{theme.id}</span></h2>
                </div>
                <Button size="sm" variant={activePreset === theme.id ? 'ghost' : 'primary'} aria-pressed={activePreset === theme.id} icon={activePreset === theme.id && <Check aria-hidden className="size-3.5" />} onClick={() => setLook({ theme: theme.id })}>{activePreset === theme.id ? '使用中' : '全站试用'}</Button>
                <p className="w-full text-[13px] leading-5 text-[var(--fu-ink-2)]">{theme.description}</p>
                <div aria-hidden className="flex h-5 w-full gap-1">
                  {['bg', 'side', 'line', 'ink-3', 'ink-2', 'ink'].map((key) => (
                    <span key={key} className="flex-1 rounded-[4px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fu-ink)_6%,transparent)]" style={{ backgroundColor: `var(--fu-${key})` }} />
                  ))}
                  <span className="ml-2 w-10 rounded-[4px] bg-[var(--fu-primary)]" />
                </div>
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
      </details>
    </>
  )
}
