import { catalogPath, publicPath } from '../../mount'
import { screenIcons } from '../../navigation-icons'
import { Snapshot } from '../../ui/snapshot'
import { useAvatars, setAvatars, avatarCode } from '../../product-avatars'
import { useEnglish } from '../../locale'
import { Smile, Code2, Maximize2, Minimize2, Moon, PanelsTopLeft, RotateCcw, Sun } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { AppFrame, type FrameNavItem } from '@/components/blocks/app-frame'
import { Button } from '@/components/fastui/button'
import { setLook, useLook } from '../../look'
import { navigate, toggleScreenPreview, useScreenPreview } from '../../router'
import { LazyCode } from '../../ui/code'
import { installCommand } from '../../site'
import { CopyButton } from '../../ui/copy'
import { useManager } from '../../ui/install'
import { Logo } from '../../ui/logo'
import { resetDemo, setDemo, useDemo, type DemoState } from './demo'

const sources = import.meta.glob<string>('../../../components/blocks/*.tsx', { query: '?raw', import: 'default' })
const modes: [DemoState, string][] = [['ready', '正常'], ['loading', '加载中'], ['empty', '空'], ['offline', '断网'], ['error', '出错']]

/** The demo bar, then the page inside a real app frame. Only the frame and the page ship to products. */
export function Stage({ slug, block, children, onReset }: { slug: string; block: string; children: ReactNode; onReset?: () => void }) {
  const { mode, decisions, version } = useDemo()
  const frame = useRef<HTMLDivElement>(null)
  const [code, setCode] = useState(false)
  const [compact, setCompact] = useState(() => {
    try { return typeof window !== 'undefined' && sessionStorage.getItem('fastui-compact-nav') === '1' } catch { return false }
  })
  const preview = useScreenPreview()
  const { dark } = useLook()
  const manager = useManager()
  const avatars = useAvatars()
  const en = useEnglish()
  const avatarLabel = en ? 'Sprite avatars' : '精灵头像'
  const command = installCommand(avatars.enabled ? [block, 'agent-sprite-provider'] : block, manager)
  const modeLabel = preview ? '退出独立预览' : '独立预览'
  const toggleLabel = code ? '看页面' : '看源码'
  const suffix = preview ? '?preview=1' : ''
  const nav: FrameNavItem[] = [
    { id: 'inbox', label: '待处理', href: '/screens/inbox' + suffix, icon: <screenIcons.inbox aria-hidden />, count: mode === 'empty' ? 0 : decisions.length },
    { id: 'workbench', label: '工作台', href: '/screens/workbench' + suffix, icon: <screenIcons.workbench aria-hidden /> },
    { id: 'tasks', label: '任务', href: '/screens/tasks' + suffix, icon: <screenIcons.tasks aria-hidden /> },
    { id: 'devices', label: '设备', href: '/screens/devices' + suffix, icon: <screenIcons.devices aria-hidden /> },
    { id: 'integrations', label: '应用集成', href: '/screens/integrations' + suffix, icon: <screenIcons.integrations aria-hidden /> },
  ]
  const waiting = (agent: string) => mode !== 'empty' && decisions.some((item) => item.agent === agent)
  return (
    <div className={preview ? 'flex h-dvh flex-col-reverse' : 'flex h-[calc(100dvh-64px)] flex-col'}>
      <div className={'flex shrink-0 items-center gap-1 overflow-x-auto px-2 py-1.5 sm:gap-2 sm:px-4 lg:px-8 ' +
        (preview ? 'fu-material' : 'border-y border-[var(--fu-line)] bg-[var(--fu-surface)]')}>
        <Button size="sm" variant="ghost" aria-label={modeLabel} title={modeLabel} icon={preview ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          onClick={toggleScreenPreview}>
          <span className="max-sm:sr-only">{modeLabel}</span>
        </Button>
        <label className="flex shrink-0 items-center gap-2 text-[13px]">
          <span className="max-sm:sr-only">页面状态</span>
          <select value={mode} onChange={(event) => resetDemo(event.target.value as DemoState)} className="h-7 rounded-[7px] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] px-2 text-[13px]">
            {modes.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <Button variant="ghost" size="sm" title="重来" icon={<RotateCcw aria-hidden className="size-4" />} onClick={() => { onReset?.(); resetDemo(mode) }}><span className="max-sm:sr-only">重来</span></Button>
        <Button size="sm" variant="ghost" aria-pressed={avatars.enabled} aria-label={avatarLabel} title={avatarLabel}
          icon={<Smile size={15}/>} onClick={() => setAvatars({ enabled: !avatars.enabled })}>
          <span className="max-sm:sr-only">{avatarLabel}</span>
        </Button>
        {code && avatars.enabled && <CopyButton text={avatarCode(avatars)} label={en ? 'Copy avatar config' : '复制头像配置'} />}
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {!code && <Snapshot target={frame} name={slug} title={nav.find((item) => item.id === slug)?.label ?? slug} />}
          {preview && <Button variant="ghost" size="icon" aria-label={dark ? '换成浅色' : '换成深色'}
            icon={dark ? <Sun size={16} /> : <Moon size={16} />} onClick={() => setLook({ dark: !dark })} />}
          <Button variant="ghost" size="sm" title={toggleLabel} aria-pressed={code}
            icon={code ? <PanelsTopLeft size={15} /> : <Code2 size={15} />} onClick={() => setCode(!code)}>
            <span className="max-sm:sr-only">{toggleLabel}</span>
          </Button>
          <CopyButton variant="secondary" className="max-sm:hidden" text={command} label="复制安装命令" />
          <CopyButton variant="ghost" className="sm:hidden" size="icon" text={command} label="复制安装命令" />
        </div>
      </div>
      {code && <div className="min-h-0 flex-1 p-4"><LazyCode load={sources[`../../../components/blocks/${block}.tsx`]} file={`components/blocks/${block}.tsx`} className="h-full" /></div>}
      <div ref={frame} className="min-h-0 flex-1" hidden={code}>
        <AppFrame
          key={version}
          compactNav={compact}
          onCompactNavChange={(value) => {
            setCompact(value)
            try { sessionStorage.setItem('fastui-compact-nav', value ? '1' : '0') } catch { /* Tab storage can be disabled. */ }
          }}
          brand={<span className="flex items-center gap-2 [&>img]:size-5"><Logo />数字员工</span>}
          nav={nav.map((item) => ({ ...item, href: publicPath(item.href) }))}
          current={slug}
          onNavigate={(item) => navigate(catalogPath(item.href))}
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
