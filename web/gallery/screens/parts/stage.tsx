import { Inbox, Laptop, ListChecks, MessagesSquare, RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AppFrame, type FrameNavItem } from '@/components/blocks/app-frame'
import { Button } from '@/components/fastui/button'
import { navigate } from '../../router'
import { LazyCode } from '../../ui/code'
import { installCommand } from '../../site'
import { CopyButton } from '../../ui/copy'
import { useManager } from '../../ui/install'
import { Logo } from '../../ui/shell'
import { resetDemo, setDemo, useDemo, type DemoState } from './demo'

const sources = import.meta.glob<string>('../../../components/blocks/*.tsx', { query: '?raw', import: 'default' })
const modes: [DemoState, string][] = [['ready', '正常'], ['loading', '加载中'], ['empty', '空'], ['offline', '断网'], ['error', '出错']]

/** The demo bar, then the page inside a real app frame. Only the frame and the page ship to products. */
export function Stage({ slug, block, children }: { slug: string; block: string; children: ReactNode }) {
  const { mode, decisions, version } = useDemo()
  const [code, setCode] = useState(false)
  const nav: FrameNavItem[] = [
    { id: 'inbox', label: '待处理', href: '/screens/inbox', icon: <Inbox aria-hidden />, count: mode === 'empty' ? 0 : decisions.length },
    { id: 'workbench', label: '工作台', href: '/screens/workbench', icon: <MessagesSquare aria-hidden /> },
    { id: 'tasks', label: '任务', href: '/screens/tasks', icon: <ListChecks aria-hidden /> },
    { id: 'devices', label: '设备', href: '/screens/devices', icon: <Laptop aria-hidden /> },
  ]
  const waiting = (agent: string) => mode !== 'empty' && decisions.some((item) => item.agent === agent)
  return (
    <div className="flex h-[calc(100dvh-48px)] lg:h-[calc(100dvh-64px)] lg:overflow-hidden lg:rounded-b-[14px] flex-col">
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-[var(--fu-line)] px-4 py-2 lg:px-8">
        <label className="flex shrink-0 items-center gap-2 text-[13px]">
          <span className="max-sm:sr-only">页面状态</span>
          <select value={mode} onChange={(event) => resetDemo(event.target.value as DemoState)} className="h-7 rounded-[7px] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] px-2 text-[13px]">
            {modes.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <Button variant="ghost" size="sm" icon={<RotateCcw aria-hidden className="size-4" />} onClick={() => resetDemo(mode)}>重来</Button>
        <div className="ml-auto flex shrink-0 gap-2">
          <Button variant="ghost" size="sm" aria-pressed={code} onClick={() => setCode(!code)}>{code ? '看页面' : '看源码'}</Button>
          <CopyButton variant="secondary" text={installCommand(block, useManager())} label="复制安装命令" />
        </div>
      </div>
      {code && <div className="min-h-0 flex-1 p-4"><LazyCode load={sources[`../../../components/blocks/${block}.tsx`]} file={`components/blocks/${block}.tsx`} className="h-full" /></div>}
      <div className="min-h-0 flex-1" hidden={code}>
        <AppFrame
          key={version}
          brand={<span className="flex items-center gap-2"><Logo />数字员工</span>}
          nav={nav}
          current={slug}
          onNavigate={(item) => navigate(item.href)}
          team={[
            { name: '前端员工', tone: waiting('前端员工') ? 'attention' : 'running', status: waiting('前端员工') ? '等你处理' : '工作中' },
            { name: '后端员工', tone: waiting('后端员工') ? 'attention' : 'neutral', status: waiting('后端员工') ? '等你处理' : '空闲' },
            { name: '产品员工', tone: waiting('产品员工') ? 'attention' : 'neutral', status: waiting('产品员工') ? '等你处理' : '空闲' },
            { name: '测试员工', tone: 'running', status: '工作中' },
          ]}
          offline={mode === 'offline' && <span>网络断了，看到的可能不是最新的。<button type="button" className="cursor-pointer font-medium underline underline-offset-2" onClick={() => setDemo({ mode: 'ready' })}>重新连接</button></span>}
        >
          {children}
        </AppFrame>
      </div>
    </div>
  )
}
