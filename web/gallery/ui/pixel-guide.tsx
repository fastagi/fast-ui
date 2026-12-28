import { Check, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'
import { useLook } from '../look'
import { buttonDimensions, lines, pixelRules } from '../spec'
import { resolveLook } from '../theme-design'

export function PixelGuide() {
  const [small, setSmall] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actual, setActual] = useState(0)
  const sample = useRef<HTMLButtonElement>(null)
  const look = useLook()
  const { shape } = resolveLook(look)
  const d = buttonDimensions(shape, small)
  const size = small ? 'sm' : 'md'
  useEffect(() => {
    const observer = new ResizeObserver(() => setActual(sample.current?.offsetHeight ?? 0))
    observer.observe(sample.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!loading) return
    const id = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(id)
  }, [loading])
  const measures = [
    ['高度', d.height], ['单侧内边距', d.padding], ['字号', d.font], ['图标', d.icon],
    ['图文间隔', d.gap], ['圆角', d.radius === 999 ? '全圆' : d.radius],
  ]
  return (
    <section className="mt-8" aria-labelledby="pixels">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="pixels" className="scroll-mt-20 text-[16px] font-medium">按钮标尺</h2>
        <div role="group" aria-label="按钮规格" className="flex rounded-lg bg-[var(--fu-fill)] p-0.5">
          {['标准', '紧凑'].map((label, i) => (
            <button type="button" key={label} aria-pressed={small === Boolean(i)} onClick={() => setSmall(Boolean(i))}
              className="h-7 cursor-pointer rounded-md px-3 text-[13px] text-[var(--fu-ink-2)] aria-pressed:bg-[var(--fu-surface)] aria-pressed:text-[var(--fu-ink)] aria-pressed:shadow-[var(--fu-shadow)] pointer-coarse:h-11">{label}</button>
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-[var(--fu-line)]">
        <div className="bg-[var(--fu-bg)] px-3 py-9">
          <div className="relative flex items-center justify-center">
            <div aria-hidden className="pointer-events-none absolute inset-0 border-y border-dashed border-[color-mix(in_srgb,var(--fu-focus)_35%,transparent)]" />
            <div className="relative flex items-center gap-2">
              <span className="absolute right-full mr-3 flex h-full items-center whitespace-nowrap border-r border-[var(--fu-focus)] pr-2 font-mono text-xs text-[var(--fu-on-soft)] max-sm:hidden">
                {actual || d.height} px
              </span>
              <Button ref={sample} size={size} icon={<Plus aria-hidden />} loading={loading} onClick={() => setLoading(true)}>新建</Button>
              <Button size={size} variant="secondary" icon={<Check aria-hidden />} loading={loading} onClick={() => setLoading(true)}>保存</Button>
              <Button size={size} variant="soft" loading={loading} onClick={() => setLoading(true)}>允许</Button>
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-y-4 border-t border-[var(--fu-line)] py-4 sm:grid-cols-6">
          {measures.map(([label, value]) => (
            <div key={label} className="text-center">
              <dt className="text-xs text-[var(--fu-ink-2)]">{label}</dt>
              <dd className="mt-1 font-mono text-[14px] font-medium">{value}{typeof value === 'number' && <span className="ml-1 text-[11px] text-[var(--fu-ink-3)]">px</span>}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-2 text-[13px] leading-5 text-[var(--fu-ink-2)]">
        {look.scale}% · 点击任一按钮模拟加载，按 Tab 检查焦点环。表中为设计尺寸，粗指针下按钮点击区域至少 44 × 44px。
      </p>
      <h2 id="line-weights" className="mb-3 mt-8 scroll-mt-20 text-[16px] font-medium">线条与像素</h2>
      <div className="divide-y divide-[var(--fu-line)] rounded-xl border border-[var(--fu-line)] px-4">
        {lines.map(({ name, variable, width, use }) => (
          <div key={name} className="flex items-center gap-4 py-3.5">
            <span aria-hidden className={cn('w-16 shrink-0 sm:w-24', width === 1 ? 'h-px' : 'h-0.5')} style={{ backgroundColor: `var(${variable})` }} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2"><span className="text-[13px] font-medium">{name}</span><code className="text-xs text-[var(--fu-ink-3)]">{variable}</code></div>
              <p className="mt-0.5 text-xs leading-[18px] text-[var(--fu-ink-2)]">{use}</p>
            </div>
            <span className="font-mono text-[13px]">{width} px</span>
          </div>
        ))}
      </div>
      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[13px] leading-5 text-[var(--fu-ink-2)]">
        {pixelRules.map((rule) => <li key={rule}>{rule}</li>)}
      </ul>
    </section>
  )
}
