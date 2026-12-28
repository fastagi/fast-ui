import { Snapshot } from './snapshot'
import { Check, CircleAlert, Filter, Info, KeyRound, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Checkbox } from '@/components/fastui/choice'
import { Dialog } from '@/components/fastui/dialog'
import { Input } from '@/components/fastui/field'
import { StatusBadge } from '@/components/fastui/status'
import { actionCases, buttons, buttonStates, toneColors } from '../spec'
import { useLook } from '../look'
import { resolveLook } from '../theme-design'

function SaveSettings() {
  const [saved, setSaved] = useState('每周摘要')
  const [value, setValue] = useState('每周工作摘要')
  const [fail, setFail] = useState(false)
  const [status, setStatus] = useState<'idle' | 'pending' | 'error' | 'saved'>('idle')
  const note = useId()
  const pending = status === 'pending'
  const changed = value.trim() !== saved
  const canSave = changed && !!value.trim()
  useEffect(() => {
    if (!pending) return
    const id = setTimeout(() => {
      if (fail) {
        setFail(false)
        setStatus('error')
      } else {
        setSaved(value.trim())
        setValue(value.trim())
        setStatus('saved')
      }
    }, 1000)
    return () => clearTimeout(id)
  }, [pending, fail, value])
  return (
    <form className="grid gap-3" onSubmit={(e) => {
      e.preventDefault()
      if (canSave && !pending) setStatus('pending')
    }}>
      <label className="grid gap-1.5 font-medium">
        任务名称
        <Input maxLength={60} readOnly={pending} value={value}
          onChange={(e) => { setValue(e.target.value); setStatus('idle') }} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-[var(--fu-ink-2)]">
          <Checkbox checked={fail} disabled={pending} onChange={(e) => setFail(e.target.checked)} />模拟下次失败
        </label>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={!changed || pending} onClick={() => { setValue(saved); setStatus('idle') }}>取消</Button>
          <Button type="submit" disabled={!canSave} loading={pending} aria-describedby={note}>{status === 'error' ? '重试' : '保存'}</Button>
        </div>
      </div>
      <div role="status" id={note} className="flex min-h-5 items-center gap-1.5 text-xs text-[var(--fu-ink-2)]">
        {pending ? '正在保存…' : status === 'error' ? (
          <span className="flex items-center gap-1.5 text-[var(--fu-danger-fg)]"><CircleAlert size={14} />保存失败，输入已保留。请重试。</span>
        ) : status === 'saved' ? (
          <span className="flex items-center gap-1.5 text-[var(--fu-success-fg)]"><Check size={14} />已保存，修改后可以再次提交。</span>
        ) : !value.trim() ? '请填写任务名称后再保存。' : !changed ? '没有待保存的修改。' : '有未保存的修改。'}
      </div>
    </form>
  )
}

function Approval() {
  const [answer, setAnswer] = useState('')
  return (
    <div className="grid gap-3">
      <h3 className="flex items-center gap-2 font-medium"><KeyRound size={16} />允许读取项目文件？</h3>
      <p className="text-[var(--fu-ink-2)]">仅限本次任务，助手可以查看文件，不能修改或删除。</p>
      {answer ? <p role="status">{answer}</p> : (
        <div className="flex gap-2">
          <Button variant="soft" onClick={() => setAnswer('已允许本次读取。')}>允许一次</Button>
          <Button variant="secondary" onClick={() => setAnswer('已拒绝，文件未被读取。')}>拒绝</Button>
        </div>
      )}
    </div>
  )
}

function ToggleFilter() {
  const [active, setActive] = useState(false)
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="secondary" aria-pressed={active} onClick={() => setActive(!active)} icon={active ? <Check /> : <Filter />}>只看待处理</Button>
        <span role="status" className="text-xs text-[var(--fu-ink-2)]">{active ? 1 : 2} 条记录</span>
      </div>
      <div className="flex items-center justify-between">检查登录页<StatusBadge tone="attention">待处理</StatusBadge></div>
      {!active && <div className="flex items-center justify-between">更新帮助文档<StatusBadge tone="success">已完成</StatusBadge></div>}
    </div>
  )
}

function DeleteRecord() {
  const [deleted, setDeleted] = useState(false)
  if (deleted) return <p role="status">演示记录已删除。点击「重置示例」可重新体验。</p>
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-medium">发布前检查</h3><p className="mt-1 text-[var(--fu-ink-2)]">包含 3 条运行日志</p></div>
      <Dialog title="删除「发布前检查」？" description="这条记录及 3 条运行日志将被删除。此处只演示确认流程。"
        trigger={<Button variant="danger" icon={<Trash2 />}>删除记录</Button>}
        confirmLabel="删除记录" onConfirm={() => setDeleted(true)} />
    </div>
  )
}

const examples = [SaveSettings, Approval, ToggleFilter, DeleteRecord]

function Paint({ row, state }: { row: number; state: number }) {
  const look = useLook()
  const { colors: c, vars } = resolveLook(look)
  const danger = toneColors(look.dark, 'danger')
  const { variant, name, use } = buttons[row]
  const [key, title, note] = buttonStates[state]
  const shades = {
    primary: [c['on-primary'], c.primary, vars['primary-hover'], vars['primary-pressed']],
    soft: [c['on-soft'], c.soft, vars['soft-hover'], vars['soft-pressed']],
    secondary: [c.ink, c.surface, vars['button-hover'], vars['button-down']],
    ghost: [c['ink-2'], 'transparent', c.fill, vars['ghost-down']],
    danger: [danger.fg, danger.bg, vars['danger-hover'], vars['danger-pressed']],
  }
  const [text, base, hover, down] = shades[variant]
  const fg = key === 'disabled' ? c['ink-3'] : text
  const bg = key === 'disabled' ? c.fill : key === 'hover' ? hover : key === 'down' ? down : base
  const color = (label: string, value: string) => (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
      <span aria-hidden className="size-3 rounded-sm shadow-[inset_0_0_0_1px_var(--fu-edge)]" style={{ backgroundColor: value }} />
      {label}<code>{value === 'transparent' ? '透明' : value.toUpperCase()}</code>
    </span>
  )
  return (
    <div role="status" className="grid gap-2 border-t border-[var(--fu-line)] bg-[var(--fu-bg)] px-4 py-3.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p><strong className="mr-2 font-medium text-[var(--fu-ink)]">{name}</strong>{use}</p>
        <div className="flex flex-wrap gap-4">{color(key === 'loading' ? '进度' : '文字', fg)}{color('底色', bg)}</div>
      </div>
      <p className="flex items-start gap-2"><Info aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--fu-on-soft)]" /><span><strong className="mr-2 font-medium text-[var(--fu-ink)]">{title}</strong>{note}</span></p>
    </div>
  )
}

export function ButtonGuide() {
  const [state, setState] = useState(1)
  const [row, setRow] = useState(0)
  const [scene, setScene] = useState(0)
  const [run, setRun] = useState(0)
  const [small, setSmall] = useState(false)
  const selected = useRef<HTMLTableCellElement>(null)
  const Sample = examples[scene]
  return (
    <>
      <section aria-labelledby="button-states" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="button-states" className="scroll-mt-20 text-[17px] font-medium">按钮状态</h2>
          <div className="ml-auto flex items-center gap-2">
            <Snapshot target={selected} title={buttons[row].name + ' · ' + buttonStates[state][1]} name={'button-' + buttons[row].variant + '-' + buttonStates[state][0]}
              settings={[`variant=${buttons[row].variant} · size=${small ? 'sm' : 'md'}`, buttons[row].use, buttonStates[state][2]].join('\n')} />
            <div className="spec-switch" role="group" aria-label="对照尺寸">
              {['标准', '紧凑'].map((title, index) => <button key={title} type="button" aria-pressed={small === Boolean(index)} onClick={() => setSmall(Boolean(index))}>{title}</button>)}
            </div>
          </div>
        </div>
        <div className="state-board">
          <div className="state-mobile" role="group" aria-label="对照状态">
            {buttonStates.map(([, title], index) => (
              <button type="button" key={title} aria-pressed={state === index} onClick={() => setState(index)}>{title}</button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table aria-label="按钮状态对照">
              <thead><tr>
                <th scope="col">操作类型</th>
                {buttonStates.map(([key, title], index) => (
                  <th key={key} scope="col" data-current={state === index}><button type="button" aria-pressed={state === index} onClick={() => setState(index)}>{title}</button></th>
                ))}
              </tr></thead>
              <tbody>
                {buttons.map(({ name, variant, sample }, r) => (
                  <tr key={variant}>
                    <th scope="row"><button type="button" aria-pressed={r === row} onClick={() => setRow(r)}>{name}<span>{variant}</span></button></th>
                    {buttonStates.map(([key], index) => (
                      <td ref={r === row && state === index ? selected : undefined} key={key} data-current={state === index}>
                        <button className="pick-state" type="button" tabIndex={-1} aria-label={`查看${name}的${buttonStates[index][1]}配色`}
                          onClick={() => { setRow(r); setState(index) }} />
                        <span inert aria-hidden="true">
                          <Button variant={variant} size={small ? 'sm' : 'md'} data-fu-preview={key}
                            disabled={key === 'disabled'} loading={key === 'loading'}>{sample}</Button>
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paint row={row} state={state} />
        </div>
      </section>
      <section aria-labelledby="action-cases" className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="action-cases" className="scroll-mt-20 text-[17px] font-medium">场景搭配</h2>
          <Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={() => setRun(run + 1)}>重置示例</Button>
        </div>
        <div className="scenario-box">
          <div>
            <div className="spec-switch" role="group" aria-label="选择场景">
              {actionCases.map(([title], index) => <button key={title} type="button" aria-pressed={scene === index} onClick={() => setScene(index)}>{title}</button>)}
            </div>
            <p className="mt-4 text-[13px] leading-[22px] text-[var(--fu-ink-2)]">{actionCases[scene][1]}</p>
          </div>
          <div className="scenario-demo"><Sample key={run} /></div>
        </div>
      </section>
    </>
  )
}
