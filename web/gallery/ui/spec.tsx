import { Link } from '../router'
import { Identity } from './identity'
import { ControlGuide } from './control-guide'
import { Inbox, X } from 'lucide-react'
import { useLayoutEffect, type ReactNode } from 'react'
import { ButtonGuide } from './button-guide'
import { Card } from '@/components/fastui/card'
import { StatusBadge } from '@/components/fastui/status'
import { cn } from '@/lib/utils'
import { resolveLook } from '../theme-design'
import { useLook } from '../look'
import { pageAt } from '../pages'
import * as spec from '../spec'
import { CopyButton } from './copy'
import { ForAI } from './for-ai'
import { PixelGuide } from './pixel-guide'

const quiet = 'text-[12px] leading-[18px] text-[var(--fu-ink-2)]'
const mono = 'font-[family-name:var(--fu-mono)] text-[12px] leading-[18px] text-[var(--fu-ink-3)]'

function Part({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="scroll-mt-16 text-[15px] font-medium leading-6">{title}</h2>
      {note && <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** One rule per line: what it looks like, its name and use, its value. */
function Row({ show, name, use, value, variable }: { show: ReactNode; name: ReactNode; use: string; value?: ReactNode; variable?: string }) {
  return (
    <li className="grid grid-cols-[112px_minmax(0,1fr)_auto] items-center gap-x-4 border-t border-[var(--fu-line)] px-4 py-3 first:border-t-0 sm:grid-cols-[160px_minmax(0,1fr)_auto]">
      <div className="flex min-w-0 items-center">{show}</div>
      <div className="min-w-0">
        <div className="text-[13px] font-medium leading-5">{name}</div>
        <div className={quiet}>{use}</div>
      </div>
      <div className="text-right">
        {value !== undefined && <div className="text-[13px] tabular-nums leading-5">{value}</div>}
        {variable && <div className={cn(mono, 'max-sm:hidden')}>{variable}</div>}
      </div>
    </li>
  )
}
const Rows = ({ children }: { children: ReactNode }) => <Card padded={false}><ul className="m-0 list-none p-0">{children}</ul></Card>

export function Spec() {
  useLayoutEffect(() => {
    // Client rendering can finish after the browser's initial fragment lookup.
    const target = document.getElementById(location.hash.slice(1))
    if (!target?.matches('article h2')) return
    const frame = requestAnimationFrame(() => target.scrollIntoView?.({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [])
  const look = useLook()
  const { colors, shape } = resolveLook(look)
  return (
    <article className="mx-auto max-w-[944px]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="gallery-title">设计规范</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--fu-ink-2)]">点选状态样本查看配色和交互规则，在每组下方试用控件。</p>
        </div>
        <ForAI path="/spec" markdown={pageAt('/spec')!.markdown!} prompt={(url) => `先读 ${url}，做界面时照里面的尺寸、圆角、颜色和控件状态规则写。`} />
      </div>

      <ButtonGuide />
      <ControlGuide />
      <PixelGuide />
      <Identity />

      <Part id="palette" title="基础配色" note={spec.colorRule}>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
          {spec.pairs.map(({ name, sample, fg, bg }) => (
            <li key={name} className="overflow-hidden rounded-[var(--fu-r-card)] border border-[var(--fu-line)] bg-[var(--fu-surface)]">
              <div className="grid h-16 place-items-center text-[14px] font-medium" style={{ backgroundColor: `var(--fu-${bg})`, color: `var(--fu-${fg})` }}>{sample}</div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--fu-line)] p-3">
                <div>
                  <div className="text-[13px] font-medium">{name}</div>
                  <div className={quiet}>文字 <span className={mono}>{colors[fg]}</span> · 底色 <span className={mono}>{colors[bg]}</span></div>
                </div>
                <CopyButton size="icon" label={`复制${name}配色 CSS`} title="复制文字和底色 CSS" text={`color: var(--fu-${fg});\nbackground-color: var(--fu-${bg});`} />
              </div>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="tones" title="状态色" note="四套主题共用。状态用文字或图标说明，色值按文字、底色的顺序排列。">
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
          {spec.tones.map(({ tone, name, use }) => {
            const { fg, bg } = spec.toneColors(look.dark, tone)
            return (
              <li key={tone} className="flex items-center gap-3 rounded-[var(--fu-r-card)] border border-[var(--fu-line)] bg-[var(--fu-surface)] p-3">
                <StatusBadge tone={tone}>{name}</StatusBadge>
                <div className="min-w-0">
                  <div className={quiet}>{use}</div>
                  <div className={mono}>{fg} / {bg}</div>
                </div>
              </li>
            )
          })}
        </ul>
      </Part>

      <Part id="principles" title="原则">
        <ul className="m-0 grid list-none gap-x-8 gap-y-4 p-0 sm:grid-cols-2">
          {spec.principles.map(([title, text]) => <li key={title}><div className="text-[13px] font-medium leading-5">{title}</div><p className="m-0 text-[13px] leading-5 text-[var(--fu-ink-2)]">{text}</p></li>)}
        </ul>
      </Part>

      <Part id="buttons" title="按钮选型">
        <Rows>
          {spec.buttons.map((b) => <Row key={b.variant} show={<code className={mono}>{b.variant}</code>} name={b.name} use={b.use} />)}
        </Rows>
        <ul className="mb-0 mt-4 list-disc pl-5 text-[13px] leading-6 text-[var(--fu-ink-2)]">{spec.buttonRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </Part>

      <Part id="heights" title="高度" note={`以下是常规尺寸。粗指针下，按钮的最小点击区域为 ${spec.touch} × ${spec.touch}px。`}>
        <Rows>
          {spec.sizes.map((s) => (
            <Row key={s.name} show={<span aria-hidden className="w-24 rounded-[var(--fu-r-control)] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]" style={{ height: s.variable }} />} name={s.name} use={s.use} value={shape[s.base] + s.add} variable={s.variable} />
          ))}
        </Rows>
      </Part>

      <Part id="radius" title="圆角" note={spec.radiusNote}>
        <Rows>
          {spec.radii.map((r) => (
            <Row key={r.key} show={<span aria-hidden className="h-12 w-20 border-l border-t border-[var(--fu-ink-3)] bg-[linear-gradient(135deg,var(--fu-soft),transparent_70%)]" style={{ borderTopLeftRadius: `var(--fu-${r.key})` }} />} name={r.name} use={r.use} value={shape[r.key]} variable={`--fu-${r.key}`} />
          ))}
        </Rows>
      </Part>

      <Part id="spacing" title="间距" note={<>只用这 {spec.spacing.length} 个值。卡片内边距现在是 {shape.pad}，列表行上下是 {shape.row}，随主题变。</>}>
        <Card>
          <div aria-hidden className="flex flex-wrap items-end gap-x-4 gap-y-3">
            {spec.spacing.map((s) => <div key={s.px} className="flex flex-col items-center gap-1.5"><span className="bg-[var(--fu-meter)]" style={{ width: s.px, height: s.px }} /><span className="text-[12px] tabular-nums leading-[18px] text-[var(--fu-ink-2)]">{s.px}</span></div>)}
          </div>
          <dl className="mb-0 mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5 text-[13px] leading-5">
            {spec.spacingUse.map(([range, use]) => <div key={range} className="contents"><dt className="font-medium tabular-nums">{range}</dt><dd className="m-0 text-[var(--fu-ink-2)]">{use}</dd></div>)}
          </dl>
        </Card>
      </Part>

      <Part id="type" title="文字" note="中文优先用苹方，回退到思源黑体，英文和数字用 Inter，代码用 Geist Mono。">
        <Rows>
          {spec.type.map((t) => (
            <Row key={t.key} show={<span className="truncate tabular-nums" style={{ fontSize: `var(--fu-${t.key})`, lineHeight: `${t.leading}px`, fontWeight: t.weight }}>{t.key === 'text-figure' ? '¥128' : '刷新后完成状态'}</span>} name={t.name} use={t.use} value={`${shape[t.key]} / ${t.leading}`} variable={`--fu-${t.key}`} />
          ))}
        </Rows>
      </Part>

      <Part id="colors" title="颜色">
        <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-5 p-0 sm:grid-cols-3">
          {spec.colors.map((c) => (
            <li key={c.key}>
              <span aria-hidden className="block h-12 rounded-[var(--fu-r-control)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fu-ink)_10%,transparent)]" style={{ background: `var(--fu-${c.key})` }} />
              <div className="mt-2 flex items-baseline justify-between gap-2"><span className="text-[13px] font-medium leading-5">{c.name}</span><span className={mono}>{colors[c.key]}</span></div>
              <div className={quiet}>{c.use}</div>
              <div className={mono}>--fu-{c.key}</div>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="shadows" title="阴影和描边" note="黑白灰与雾蓝的卡片用细线区分层次，暖沙的卡片用柔和投影。">
        <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-4">
          {spec.shadows.map((s) => (
            <li key={s.name}>
              <span aria-hidden className="block h-16 rounded-[var(--fu-r-control)] bg-[var(--fu-surface)]" style={{ boxShadow: `var(${s.variable})` }} />
              <div className="mt-3 text-[13px] font-medium leading-5">{s.name}</div>
              <div className={quiet}>{s.use}</div>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="icons" title="图标" note="常规 Lucide 图标线宽 1.75。团队的岗位用线性图标，工作状态单独用文字和圆点标记。">
        <Link href="/icons" className="mb-3 inline-block text-sm text-[var(--fu-on-soft)] underline underline-offset-4">打开图标库</Link>
        <Rows>{spec.icons.map((i) => <Row key={i.size} show={<Inbox aria-hidden style={{ width: i.size, height: i.size }} strokeWidth={i.size === 12 ? 2.5 : 1.75} />} name={`${i.size}`} use={i.use} variable={`size-${i.step}`} />)}</Rows>
      </Part>

      <Part id="motion" title="动效" note="鼠标移到方块上看快慢。系统设了减少动效时全部停掉。">
        <Rows>
          {spec.motion.map((m) => (
            <Row key={m.name} show={<span aria-hidden className="group flex h-6 w-24 items-center rounded-[var(--fu-r-control)] bg-[var(--fu-fill)] px-1"><span className="size-4 rounded-[var(--fu-r-tag)] bg-[var(--fu-meter)] transition-transform ease-[var(--fu-ease)] group-hover:translate-x-[72px] motion-reduce:transition-none" style={{ transitionDuration: `var(${m.variable})` }} /></span>} name={m.name} use={m.use} value={`${m.ms} 毫秒`} variable={m.variable} />
          ))}
        </Rows>
      </Part>

      <Part id="never" title="不要这样做">
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {spec.never.map((text) => <li key={text} className="flex items-start gap-2 text-[13px] leading-5"><X aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--fu-danger-fg)]" />{text.replaceAll('`', '')}</li>)}
        </ul>
      </Part>
    </article>
  )
}
