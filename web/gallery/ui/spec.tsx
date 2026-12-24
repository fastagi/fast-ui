import { Check, Inbox, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { Card } from '@/components/fastui/card'
import { StatusBadge } from '@/components/fastui/status'
import { cn } from '@/lib/utils'
import { useLook } from '../look'
import { pageAt } from '../pages'
import * as spec from '../spec'
import { ForAI } from './for-ai'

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

function Example({ good, children, note }: { good?: boolean; children: ReactNode; note: string }) {
  const Icon = good ? Check : X
  return (
    <figure className="m-0">
      <div className="grid min-h-36 place-items-center rounded-[var(--fu-r-card)] bg-[var(--fu-side)] p-5">{children}</div>
      <figcaption className="mt-2 flex items-start gap-1.5 text-[13px] leading-5">
        <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', good ? 'text-[var(--fu-success-fg)]' : 'text-[var(--fu-danger-fg)]')} />
        <span><span className="sr-only">{good ? '要这样：' : '不要这样：'}</span>{note}</span>
      </figcaption>
    </figure>
  )
}

function Ask({ children }: { children: ReactNode }) {
  return (
    <Card className="w-full max-w-[300px]">
      <p className="m-0 text-[length:var(--fu-text-title)] font-medium leading-5">合并到 main？</p>
      <p className="m-0 mt-1 text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">测试全部通过。</p>
      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </Card>
  )
}

export function Spec() {
  const look = useLook()
  const theme = look.theme as spec.ThemeId
  return (
    <article className="max-w-[760px]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-medium leading-7 tracking-[-0.01em]">设计规范</h1>
          <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">单位都是像素。右上角换主题或深色，下面的样子和数值会一起变。</p>
        </div>
        <ForAI path="/spec" markdown={pageAt('/spec')!.markdown!} prompt={(url) => `先读 ${url}，做界面时照里面的尺寸、圆角、颜色和按钮规则写。`} />
      </div>

      <Part id="principles" title="原则">
        <ul className="m-0 grid list-none gap-x-8 gap-y-4 p-0 sm:grid-cols-2">
          {spec.principles.map(([title, text]) => <li key={title}><div className="text-[13px] font-medium leading-5">{title}</div><p className="m-0 text-[13px] leading-5 text-[var(--fu-ink-2)]">{text}</p></li>)}
        </ul>
      </Part>

      <Part id="buttons" title="按钮">
        <Rows>
          {spec.buttons.map((b) => <Row key={b.variant} show={<Button variant={b.variant}>{b.sample}</Button>} name={b.name} use={b.use} variable={b.variant} />)}
        </Rows>
        <ul className="mb-0 mt-4 list-disc pl-5 text-[13px] leading-6 text-[var(--fu-ink-2)]">{spec.buttonRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Example good note="一个主按钮，主次一眼分清"><Ask><Button>合并</Button><Button variant="secondary">打回</Button></Ask></Example>
          <Example note="两个主按钮，不知道该点哪个"><Ask><Button>合并</Button><Button>打回</Button></Ask></Example>
        </div>
      </Part>

      <Part id="heights" title="高度" note={`触屏上能点的东西至少 ${spec.touch} 高。`}>
        <Rows>
          {spec.sizes.map((s) => (
            <Row key={s.name} show={<span aria-hidden className="w-24 rounded-[var(--fu-r-control)] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]" style={{ height: s.variable }} />} name={s.name} use={s.use} value={spec.px(theme, s.base, s.add)} variable={s.variable} />
          ))}
        </Rows>
      </Part>

      <Part id="radius" title="圆角" note={spec.radiusNote}>
        <Rows>
          {spec.radii.map((r) => (
            <Row key={r.key} show={<span aria-hidden className="h-12 w-20 border-l border-t border-[var(--fu-ink-3)] bg-[linear-gradient(135deg,var(--fu-soft),transparent_70%)]" style={{ borderTopLeftRadius: `var(--fu-${r.key})` }} />} name={r.name} use={r.use} value={spec.px(theme, r.key)} variable={`--fu-${r.key}`} />
          ))}
        </Rows>
      </Part>

      <Part id="spacing" title="间距" note={<>只用这 {spec.spacing.length} 个值。卡片内边距现在是 {spec.px(theme, 'pad')}，列表行上下是 {spec.px(theme, 'row')}，随主题变。</>}>
        <Card>
          <div aria-hidden className="flex flex-wrap items-end gap-x-4 gap-y-3">
            {spec.spacing.map((s) => <div key={s.px} className="flex flex-col items-center gap-1.5"><span className="bg-[var(--fu-meter)]" style={{ width: s.px, height: s.px }} /><span className="text-[12px] tabular-nums leading-[18px] text-[var(--fu-ink-2)]">{s.px}</span></div>)}
          </div>
          <dl className="mb-0 mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5 text-[13px] leading-5">
            {spec.spacingUse.map(([range, use]) => <div key={range} className="contents"><dt className="font-medium tabular-nums">{range}</dt><dd className="m-0 text-[var(--fu-ink-2)]">{use}</dd></div>)}
          </dl>
        </Card>
      </Part>

      <Part id="type" title="文字" note="中文用思源黑体，英文和数字用 Inter，代码用 Geist Mono。">
        <Rows>
          {spec.type.map((t) => (
            <Row key={t.key} show={<span className="truncate tabular-nums" style={{ fontSize: `var(--fu-${t.key})`, lineHeight: `${t.leading}px`, fontWeight: t.weight }}>{t.key === 'text-figure' ? '¥128' : '刷新后完成状态'}</span>} name={t.name} use={t.use} value={`${spec.px(theme, t.key)} / ${t.leading}`} variable={`--fu-${t.key}`} />
          ))}
        </Rows>
      </Part>

      <Part id="colors" title="颜色">
        <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-5 p-0 sm:grid-cols-3">
          {spec.colors.map((c) => (
            <li key={c.key}>
              <span aria-hidden className="block h-12 rounded-[var(--fu-r-control)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fu-ink)_10%,transparent)]" style={{ background: `var(--fu-${c.key})` }} />
              <div className="mt-2 flex items-baseline justify-between gap-2"><span className="text-[13px] font-medium leading-5">{c.name}</span><span className={mono}>{spec.hex(theme, look.dark, c.key)}</span></div>
              <div className={quiet}>{c.use}</div>
              <div className={mono}>--fu-{c.key}</div>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="tones" title="状态色" note="三套主题共用。颜色旁边一定有文字或图标。">
        <Rows>{spec.tones.map((t) => <Row key={t.tone} show={<StatusBadge tone={t.tone}>{t.name}</StatusBadge>} name={t.tone} use={t.use} />)}</Rows>
      </Part>

      <Part id="shadows" title="阴影和描边" note="雾蓝用实线代替阴影，暖沙的阴影更宽更柔。">
        <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-5">
          {spec.shadows.map((s) => (
            <li key={s.name}>
              <span aria-hidden className="block h-16 rounded-[var(--fu-r-control)] bg-[var(--fu-surface)]" style={{ boxShadow: `var(${s.variable})` }} />
              <div className="mt-3 text-[13px] font-medium leading-5">{s.name}</div>
              <div className={quiet}>{s.use}</div>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="icons" title="图标" note="只用 lucide，线宽 2。">
        <Rows>{spec.icons.map((i) => <Row key={i.size} show={<Inbox aria-hidden style={{ width: i.size, height: i.size }} strokeWidth={i.size === 12 ? 2.5 : 2} />} name={`${i.size}`} use={i.use} variable={`size-${i.step}`} />)}</Rows>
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
