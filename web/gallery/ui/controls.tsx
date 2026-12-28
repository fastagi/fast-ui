import { useEnglish, displayName } from '../locale'
import { Switch } from '@/components/kit/switch-clean'
import { Slider } from '@/components/fastui/slider'
import { Input } from '@/components/fastui/field'
import { Select } from '@/components/fastui/select'
import type { Controls, Values } from '../doc'

export function ControlPanel({ controls, values, onChange }: { controls: Controls; values: Values<Controls>; onChange: (key: string, value: unknown) => void }) {
  const en = useEnglish()
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(controls).map(([key, control]) => {
        const id = `control-${key}`
        const name = (
          <label htmlFor={id} title={key} className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-[13px]">
            {en ? displayName(key[0].toUpperCase() + key.slice(1)) : control.label}
            {!en && <span className="sr-only">{key}</span>}
          </label>
        )
        if (control.type === 'boolean')
          return (
            <div key={key} className="flex min-h-7 items-center justify-between gap-3">
              {name}
              <div data-kit="switch"><Switch aria-label={en ? displayName(key) : control.label} id={id} size="sm" checked={Boolean(values[key])} onChange={(e) => onChange(key, e.target.checked)} /></div>
            </div>
          )
        return (
          <div key={key} className="flex flex-col gap-1.5">
            {control.type === 'number' ? (
              <div className="flex items-center justify-between gap-2">
                {name}
                <output htmlFor={id} className="min-w-8 rounded-md bg-[var(--fu-fill)] px-2 py-0.5 text-center font-mono text-xs tabular-nums text-[var(--fu-ink)]">{String(values[key])}</output>
              </div>
            ) : (
              name
            )}
            {control.type === 'text' && <Input id={id} value={String(values[key])} onChange={(e) => onChange(key, e.target.value)} />}
            {control.type === 'number' && <Slider id={id} className="h-6" min={control.min} max={control.max} step={control.step ?? 1} value={Number(values[key])} onValueChange={(v) => onChange(key, v)} />}
            {control.type === 'select' && <Select id={id} options={control.options.map((o) => en ? { ...o, label: 'en' in o && typeof o.en === 'string' ? o.en : displayName(o.value) } : o)} value={String(values[key])} onValueChange={(next) => onChange(key, next)} />}
          </div>
        )
      })}
    </div>
  )
}
