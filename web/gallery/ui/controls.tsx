import type { CSSProperties } from 'react'
import { Input } from '@/components/fastui/field'
import { Select } from '@/components/fastui/select'
import type { Controls, Values } from '../doc'

export function ControlPanel({ controls, values, onChange }: { controls: Controls; values: Values<Controls>; onChange: (key: string, value: unknown) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(controls).map(([key, control]) => {
        const id = `control-${key}`
        const name = (
          <label htmlFor={id} className="flex items-baseline gap-1.5 text-[13px]">
            {control.label}
            <span className="font-[family-name:var(--fu-mono)] text-[11px] text-[var(--fu-ink-3)]">{key}</span>
          </label>
        )
        if (control.type === 'boolean')
          return (
            <div key={key} className="flex min-h-7 items-center justify-between gap-3">
              {name}
              <input id={id} type="checkbox" role="switch" checked={Boolean(values[key])} onChange={(e) => onChange(key, e.target.checked)} className="h-[18px] w-[30px] shrink-0 cursor-pointer appearance-none rounded-full bg-[color-mix(in_srgb,var(--fu-ink)_16%,transparent)] p-0.5 transition-colors duration-200 before:block before:size-[14px] before:rounded-full before:bg-white before:shadow-sm before:transition-transform before:duration-[260ms] before:ease-[var(--fu-ease)] checked:bg-[var(--fu-primary)] checked:before:translate-x-3 active:before:scale-90" />
            </div>
          )
        return (
          <div key={key} className="flex flex-col gap-1.5">
            {control.type === 'number' ? (
              <div className="flex justify-between">
                {name}
                <span className="text-[13px] tabular-nums text-[var(--fu-ink-2)]">{String(values[key])}</span>
              </div>
            ) : (
              name
            )}
            {control.type === 'text' && <Input id={id} value={String(values[key])} onChange={(e) => onChange(key, e.target.value)} />}
            {control.type === 'number' && <input id={id} type="range" className="fu-range h-6 w-full cursor-pointer" style={{ '--fu-at': `${((Number(values[key]) - control.min) / (control.max - control.min)) * 100}%` } as CSSProperties} min={control.min} max={control.max} step={control.step ?? 1} value={Number(values[key])} onChange={(e) => onChange(key, Number(e.target.value))} />}
            {control.type === 'select' && <Select id={id} options={[...control.options]} value={String(values[key])} onValueChange={(next) => onChange(key, next)} />}
          </div>
        )
      })}
    </div>
  )
}
