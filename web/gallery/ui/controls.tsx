import type { Controls, Values } from '../doc'

const field = 'h-9 w-full rounded-[10px] border border-[var(--fu-line)] bg-[var(--fu-surface)] px-3 text-sm text-[var(--fu-ink)]'

export function ControlPanel({ controls, values, onChange }: { controls: Controls; values: Values<Controls>; onChange: (key: string, value: unknown) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(controls).map(([key, control]) => {
        const id = `control-${key}`
        const name = (
          <label htmlFor={id} className="flex items-baseline gap-2 text-sm">
            {control.label}
            <span className="font-[family-name:var(--fu-mono)] text-[13px] text-[var(--fu-ink-3)]">{key}</span>
          </label>
        )
        if (control.type === 'boolean')
          return (
            <div key={key} className="flex min-h-9 items-center justify-between gap-3">
              {name}
              <input id={id} type="checkbox" role="switch" checked={Boolean(values[key])} onChange={(e) => onChange(key, e.target.checked)} className="h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full bg-[var(--fu-ink-3)] p-0.5 transition-colors before:block before:size-4 before:rounded-full before:bg-[var(--fu-surface)] before:transition-transform checked:bg-[var(--fu-primary)] checked:before:translate-x-4" />
            </div>
          )
        return (
          <div key={key} className="flex flex-col gap-1.5">
            {control.type === 'number' ? (
              <div className="flex justify-between">
                {name}
                <span className="text-sm tabular-nums">{String(values[key])}</span>
              </div>
            ) : (
              name
            )}
            {control.type === 'text' && <input id={id} className={field} value={String(values[key])} onChange={(e) => onChange(key, e.target.value)} />}
            {control.type === 'number' && <input id={id} type="range" className="h-6 w-full accent-[var(--fu-primary)]" min={control.min} max={control.max} step={control.step ?? 1} value={Number(values[key])} onChange={(e) => onChange(key, Number(e.target.value))} />}
            {control.type === 'select' && (
              <select id={id} className={field} value={String(values[key])} onChange={(e) => onChange(key, e.target.value)}>
                {control.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            )}
          </div>
        )
      })}
    </div>
  )
}
