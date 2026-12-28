import { useState } from 'react'
import { CodeXml, Smile } from 'lucide-react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { AgentSprite, spriteKinds, type SpriteKind } from '@/components/fastui/agent-sprite'
import { AgentSpriteProvider } from '@/components/fastui/agent-sprite-provider'
import { Button } from '@/components/fastui/button'
import { Dialog } from '@/components/fastui/dialog'
import { useEnglish } from '../locale'
import { avatarCode, roleIds, roleNames, setAvatars, useAvatars, type AvatarConfig } from '../product-avatars'
import { sprites } from '../sprites'
import { installCommand } from '../site'
import { Link } from '../router'
import { useManager } from './install'
import { CopyButton } from './copy'

function ExportAvatars({ config }: { config: AvatarConfig }) {
  const en = useEnglish()
  const manager = useManager()
  return <div className="flex flex-wrap gap-1">
    <CopyButton size="sm" label={en ? 'Install' : '复制安装命令'} text={installCommand('agent-sprite-provider', manager)} />
    <CopyButton size="sm" label={en ? 'Copy JSX' : '复制配置'} text={avatarCode(config)} />
  </div>
}

export function AvatarEditor({ sprite }: { sprite?: SpriteKind }) {
  const current = useAvatars()
  const en = useEnglish()
  const i = en ? 1 : 0
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(current)
  const [role, setRole] = useState(roleIds[0])
  const config = sprite ? { ...draft, roles: { ...draft.roles, [role]: sprite } } : draft
  const title = sprite ? (en ? 'Use in product' : '用于产品') : (en ? 'Assign sprites' : '分配精灵')
  return <Dialog open={open} onOpenChange={next => {
    if (next) setDraft({ ...current, enabled: true })
    setOpen(next)
  }} title={sprite ? title + ' · ' + sprites[sprite][i] : title}
    description={sprite ? (en ? 'Choose a role. Other assignments stay unchanged.' : '选择一个岗位，保留其他岗位的分配。') :
      (en ? 'Applies to agent avatars across the gallery.' : '统一设置侧栏、消息和任务里的助手头像。')}
    trigger={<Button variant={sprite ? 'primary' : 'ghost'} size={sprite ? 'md' : 'sm'} icon={sprite && <Smile size={16}/>}>{title}</Button>}
    confirmVariant="primary" confirmLabel={en ? 'Apply' : '应用到产品'} cancelLabel={en ? 'Cancel' : '取消'}
    onConfirm={() => setAvatars(config)}>
    {open && <div className="grid gap-3 text-[13px]">
      <AgentSpriteProvider {...config}>
        <div className={sprite ? 'grid grid-cols-2 gap-2' : 'grid gap-1'}>
          {roleIds.map(id => {
            const name = roleNames[id][i]
            const avatar = <AgentAvatar name={name} agentRole={id === 'default' ? undefined : id} size={32} aria-hidden />
            return sprite ? <Button key={id} variant={role === id ? 'secondary' : 'ghost'} className="h-12 justify-start" aria-pressed={role === id}
              onClick={() => setRole(id)}>{avatar}{name}</Button> :
              <label key={id} className="flex items-center gap-3">{avatar}{name}
                <select className="ml-auto h-8 w-1/2 rounded-lg border border-[var(--fu-line)] bg-[var(--fu-surface)] px-2"
                  value={draft.roles[id] || ''} onChange={event => setDraft({ ...draft, roles: { ...draft.roles, [id]: event.target.value as SpriteKind || false } })}>
                  <option value="">{en ? 'Role icon' : '岗位图标'}</option>
                  {spriteKinds.map(kind => <option key={kind} value={kind}>{sprites[kind][i]}</option>)}
                </select>
              </label>
          })}
        </div>
      </AgentSpriteProvider>
      <label className="flex items-center gap-2 border-t border-[var(--fu-line)] pt-3">
        <input type="checkbox" checked={draft.animated} onChange={event => setDraft({ ...draft, animated: event.target.checked })}/>
        {en ? 'Animate avatars from 32 px' : '头像动效（32 px 及以上）'}
      </label>
      <p className="text-[var(--fu-ink-2)]">{en ? 'Wrap your layout in ProductAvatars.' : '将复制的 ProductAvatars 包在产品布局外层。'}</p>
      <ExportAvatars config={config}/>
    </div>}
  </Dialog>
}

export function AvatarStyle() {
  const en = useEnglish()
  const { enabled } = useAvatars()
  return <fieldset>
    <legend>{en ? 'Agent avatars' : '助手形象'}</legend>
    <div className="theme-choices single-line">
      <button type="button" aria-pressed={!enabled} onClick={() => setAvatars({ enabled: false })}><CodeXml size={16}/>{en ? 'Icons' : '岗位图标'}</button>
      <button type="button" aria-pressed={enabled} onClick={() => setAvatars({ enabled: true })}><AgentSprite kind="drift" size={18}/>{en ? 'Sprites' : '精灵头像'}</button>
    </div>
    {enabled && <div className="mt-2 flex items-center justify-between">
      <div className="flex gap-1">{roleIds.slice(0,4).map(id => <AgentAvatar key={id} name={roleNames[id][en ? 1 : 0]} size={24}/>)}</div>
      <AvatarEditor/>
    </div>}
  </fieldset>
}

export function ProductOption({ sprite }: { sprite: SpriteKind }) {
  const en = useEnglish()
  const config = useAvatars()
  const assigned = roleIds.filter(id => config.roles[id] === sprite).map(id => roleNames[id][en ? 1 : 0])
  return <>
    <AvatarEditor sprite={sprite}/>
    {config.enabled && <Link className="sl-link" href="/screens/inbox?preview=1">
      {assigned.length ? assigned.join(en ? ', ' : '、') + ' · ' : ''}{en ? 'View product →' : '查看产品效果 →'}
    </Link>}
  </>
}
