import { Snapshot } from './snapshot'
import { Check, ChevronDown, Inbox, Layers, MousePointer2, Settings, Trash2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Checkbox } from '@/components/fastui/choice'
import { Field, Input } from '@/components/fastui/field'
import { Menu } from '@/components/fastui/menu'
import { Select } from '@/components/fastui/select'
import { Switch } from '@/components/kit/switch-clean'
import { controlSpecs, metricsFor, type ControlKind, type ControlSpec } from '../control-spec'
import { useLook } from '../look'
import { toneColors } from '../spec'
import { mix, resolveLook } from '../theme-design'

const options = [
  { value: 'all', label: '所有消息' },
  { value: 'mentions', label: '仅提及我' },
  { value: 'none', label: '全部静音', disabled: true },
]

function DropdownSample({ state }: { state: string }) {
  if (['idle', 'hover', 'focus', 'open', 'error', 'locked'].includes(state)) {
    const filled = ['focus', 'open', 'locked'].includes(state)
    return <Select options={options} placeholder="通知范围" value={filled ? 'mentions' : undefined}
      disabled={state === 'locked'} aria-invalid={state === 'error'} data-fu-preview={state}
      data-state={state === 'open' ? 'open' : 'closed'} />
  }
  const danger = state.startsWith('danger')
  const selected = state === 'selected'
  return (
    <div className="fu-option w-full" data-highlighted={['highlight', 'dangerHover'].includes(state) || undefined}
      data-disabled={state === 'disabled' || undefined} data-state={selected ? 'checked' : undefined} data-danger={danger || undefined}>
      {danger ? <><Trash2 size={16} />移除规则</> : selected ? <>仅提及我<Check className="ml-auto text-[var(--fu-on-soft)]" size={14} /></>
        : state === 'disabled' ? '全部静音' : '所有消息'}
    </div>
  )
}

function Sample({ kind, state }: { kind: ControlKind; state: string }) {
  const disabled = state === 'disabled' || state === 'locked'
  switch (kind) {
    case 'field': {
      const error = state === 'error' || state === 'invalidFocus'
      return <Input placeholder="输入邮箱" defaultValue={['idle', 'hover'].includes(state) ? '' : error ? 'lin@' : 'lin@ui.dev'}
        aria-invalid={error} disabled={disabled} readOnly={state === 'readonly'} data-fu-preview={state === 'invalidFocus' ? 'focus' : state} />
    }
    case 'dropdown':
      return <DropdownSample state={state} />
    case 'switch':
      return <div data-kit="switch"><Switch label="消息提醒" disabled={disabled}
        data-fu-preview={state.endsWith('Hover') ? 'hover' : state} defaultChecked={!state.startsWith('off') && state !== 'disabled'} /></div>
    case 'checkbox':
      return <span className="flex items-center gap-2"><Checkbox disabled={disabled} aria-invalid={state === 'error'}
        defaultChecked={['down', 'checked', 'focus', 'disabled'].includes(state)} data-fu-preview={state} />项目更新</span>
    case 'sidebar':
      return ['closed', 'expanded'].includes(state)
        ? <button className="nav-heading" aria-expanded={state === 'expanded'}>工作空间<ChevronDown size={13} /></button>
        : <button className="fu-nav-item w-full" disabled={disabled} data-fu-preview={state} aria-current={state === 'current' ? 'page' : undefined}><Inbox />收件箱</button>
  }
}

function FieldDemo() {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const error = touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  return <Field label="通知邮箱" error={error && '请填写完整邮箱，例如 lin@example.com'} hint={!error && '移出焦点后校验，修改正确后提示自动消失。'}>
    <Input type="email" placeholder="lin@example.com" value={value} onChange={(e) => setValue(e.target.value)} onBlur={() => setTouched(true)} />
  </Field>
}

function DropdownDemo() {
  const [value, setValue] = useState('mentions')
  const [removed, setRemoved] = useState(false)
  return <>
    <div className="flex items-end gap-2">
      <Field label="通知范围"><Select options={options} value={value} onValueChange={setValue} disabled={removed} /></Field>
      {removed ? <Button variant="secondary" onClick={() => setRemoved(false)}>恢复规则</Button> :
        <Menu trigger={<Button variant="secondary">操作<ChevronDown size={14} /></Button>} items={[
          { label: '恢复默认范围', onSelect: () => setValue('mentions') },
          { label: '导出规则', disabled: true, onSelect: () => {} },
          { label: '移除规则', danger: true, icon: <Trash2 />, onSelect: () => setRemoved(true) },
        ]} />}
    </div>
    <p role="status">{removed ? '已移除本地规则，可恢复原来的选择。' : '用 ↑ ↓ 移动，回车确认，Esc 关闭。'}</p>
  </>
}

function SwitchDemo() {
  const [enabled, setEnabled] = useState(true)
  return <div data-kit="switch">
    <Switch label="消息提醒" placement="end" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
    <div className="mt-4"><Switch label="播放提示音" placement="end" disabled={!enabled} defaultChecked
      description={enabled ? '收到新消息时播放' : '开启消息提醒后可调整'} /></div>
  </div>
}

function CheckboxDemo() {
  const [values, setValues] = useState([true, false])
  const all = values.every(Boolean)
  const mixed = !all && values.some(Boolean)
  return <fieldset className="choice-demo">
    <legend className="sr-only">订阅内容</legend>
    <label><Checkbox checked={all} ref={(input) => { if (input) input.indeterminate = mixed }}
      onChange={(e) => setValues(values.map(() => e.target.checked))} />全部订阅
      <span className="ml-auto text-[var(--fu-ink-3)]">{values.filter(Boolean).length} / {values.length}</span></label>
    {['项目更新', '每周摘要'].map((name, i) => <label key={name} className="pl-6">
      <Checkbox checked={values[i]} onChange={(e) => setValues(values.map((v, j) => i === j ? e.target.checked : v))} />{name}
    </label>)}
  </fieldset>
}

function SidebarDemo() {
  const id = useId()
  const [open, setOpen] = useState(true)
  const [page, setPage] = useState('收件箱')
  return <div className="rounded-[var(--fu-r-control)] bg-[var(--fu-nav)] p-2">
    <button className="nav-heading" aria-controls={id} aria-expanded={open} onClick={() => setOpen(!open)}>工作空间<ChevronDown size={13} /></button>
    <div hidden={!open} id={id}>
      {([['收件箱', Inbox], ['项目', Layers], ['设置', Settings]] as const).map(([name, Icon]) =>
        <button key={name} className="fu-nav-item w-full" disabled={name === '设置'} aria-current={name === page ? 'page' : undefined}
          onClick={() => setPage(name)}><Icon aria-hidden />{name}</button>)}
    </div>
  </div>
}

const demos = { field: FieldDemo, dropdown: DropdownDemo, switch: SwitchDemo, checkbox: CheckboxDemo, sidebar: SidebarDemo }

function StateGroup({ group }: { group: ControlSpec }) {
  const look = useLook()
  const { vars, shape } = resolveLook(look)
  const danger = toneColors(look.dark, 'danger')
  const neutral = (weight: number) => mix(vars.surface, vars.ink, weight)
  const colors: Record<string, string> = {
    ...vars, white: '#ffffff', 'danger-fg': danger.fg, 'danger-bg': danger.bg,
    'field-edge': neutral(.19), 'field-hover': neutral(.4), 'check-edge': neutral(.52),
    track: neutral(.32), 'track-hover': neutral(.44), selected: mix(vars.surface, vars.soft, .55),
  }
  const [active, setActive] = useState(group.initial)
  const [, label, rule, palette] = group.samples.find(([key]) => key === active)!
  const id = group.kind + '-states'
  const selected = useRef<HTMLDivElement>(null)
  const Demo = demos[group.kind]
  return (
    <section aria-labelledby={id} className="mt-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id} className="scroll-mt-20 text-[17px] font-medium">{group.title}状态</h2>
        <span className="ml-auto text-xs text-[var(--fu-ink-2)]">{metricsFor(group, shape, look.scale)}</span>
        <Snapshot target={selected} title={group.title + ' · ' + label} name={group.kind + '-' + active}
          settings={[metricsFor(group, shape, look.scale), rule, Object.entries(palette).map(([role, token]) => role + ' ' + colors[token]).join(' · ')].join('\n')} />
      </div>
      <div className="control-board" data-kind={group.kind}>
        <div className="control-grid">
          {group.samples.map(([key, title]) => (
            <div ref={active === key ? selected : undefined} key={key} className="control-cell">
              <button aria-pressed={key === active} onClick={() => setActive(key)}>
                {title}{key === active && <Check size={14} aria-hidden />}
              </button>
              <div inert aria-hidden><Sample kind={group.kind} state={key} /></div>
            </div>
          ))}
        </div>
        <div className="scenario-box">
          <div aria-live="polite" aria-atomic="true">
            <h3 className="font-medium">{label}</h3>
            <p className="mt-1.5 text-[var(--fu-ink-2)]">{rule}</p>
            <dl className="mt-4 grid grid-cols-2 gap-2">
              {Object.entries(palette).map(([name, token]) => <div key={name} className="flex flex-wrap items-center gap-1.5 text-xs">
                <dt className="flex items-center gap-1.5 text-[var(--fu-ink-2)]"><i style={{ backgroundColor: colors[token] }} />{name}</dt>
                <dd className="font-mono uppercase">{colors[token]}</dd>
              </div>)}
            </dl>
          </div>
          <div className="scenario-demo">
            <div className="control-demo" role="group" aria-label={'试用' + group.title}>
              <div className="mb-3 flex items-center gap-1.5 text-xs text-[var(--fu-ink-3)]" aria-hidden><MousePointer2 size={13} />试用{group.title}</div>
              <Demo />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ControlGuide() {
  return controlSpecs.map((group) => <StateGroup key={group.kind} group={group} />)
}
