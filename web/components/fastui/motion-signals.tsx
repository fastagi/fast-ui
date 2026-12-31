'use client'

import { useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowUp, Check, FileText, Minus, Pause, Play, Plus, RotateCcw, X } from 'lucide-react'
import { NumberTicker } from '@/components/fastui/number-ticker'

type Mode = 'idle' | 'thinking' | 'done'

/** A non-interactive mark for an existing, labelled progress indicator. */
export function OrbMark({ mode }: { mode: Mode }) {
  return (
    <span className="fu-mx mx-orb mx-orb-inline" data-phase={mode} aria-hidden>
      <span className="mx-orbit">
        <i />
        <i />
        <i />
        {mode === 'done' && <Check size={25} />}
      </span>
    </span>
  )
}

/** The state belongs to the calling agent. No polling, canvas, or model connection. */
export function ThinkingOrb({
  mode,
  label,
  action,
  onAction,
}: {
  mode: Mode
  label: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="fu-mx mx-orb" data-phase={mode}>
      <button type="button" aria-label={action} onClick={onAction}>
        <OrbMark mode={mode} />
        <span key={mode} className="mx-orb-label">
          {label}
        </span>
      </button>
      <span role="status" className="sr-only">
        {label}
      </span>
    </div>
  )
}

/** Samples are normalized magnitudes, independent of any capture or playback API. */
export function VoiceWave({
  samples,
  progress,
  playing,
  label,
  toggleLabel,
  time,
  onToggle,
  onSeek,
}: {
  samples: number[]
  progress: number
  playing: boolean
  label: string
  toggleLabel: string
  time: string
  onToggle: () => void
  onSeek: (fraction: number) => void
}) {
  const at = Math.min(1, Math.max(0, progress))
  return (
    <div className="fu-mx mx-voice" data-playing={playing}>
      <button className="mx-icon-button" type="button" onClick={onToggle} aria-label={toggleLabel}>
        <span key={String(playing)}>{playing ? <Pause /> : <Play />}</span>
      </button>
      <div className="mx-wave">
        {samples.map((sample, i) => (
          <i
            data-edge={Math.abs(i + 0.5 - at * samples.length) < 1.6}
            aria-hidden
            key={i}
            data-heard={(i + 0.5) / samples.length <= at}
            style={
              {
                height: Math.min(100, Math.max(7, sample * 100)) + '%',
                '--mx-delay': -((i * 137) % 800) + 'ms',
              } as CSSProperties
            }
          />
        ))}
        <span aria-hidden className="mx-cursor" style={{ left: at * 100 + '%' }} />
        <input
          type="range"
          min={0}
          max={1000}
          aria-label={label}
          aria-valuetext={time}
          value={Math.round(at * 1000)}
          onChange={(e) => onSeek(+e.target.value / 1000)}
        />
      </div>
      <time>{time}</time>
    </div>
  )
}

export function RollingAmount({
  initial,
  step = 1,
  label,
  locale = 'zh-CN',
  increase,
  decrease,
  onChange,
}: {
  initial: number
  step?: number
  label: string
  locale?: string
  increase: string
  decrease: string
  onChange?: (amount: number) => void
}) {
  const [value, setValue] = useState(initial)
  function move(delta: number) {
    const next = value + delta
    setValue(next)
    onChange?.(next)
  }
  const Arrow = value < initial ? ArrowDown : ArrowUp
  return (
    <div className="fu-mx mx-amount">
      <small>{label}</small>
      <div>
        <button className="mx-icon-button" type="button" aria-label={decrease} onClick={() => move(-step)}>
          <Minus />
        </button>
        <output>
          <NumberTicker value={value} locale={locale} />
        </output>
        <button className="mx-icon-button" type="button" aria-label={increase} onClick={() => move(step)}>
          <Plus />
        </button>
      </div>
      <span data-sign={Math.sign(value - initial)}>
        {value !== initial && <Arrow size={13} />}
        {Math.abs(value - initial)}
      </span>
    </div>
  )
}

type TransferState = 'ready' | 'sending' | 'cancelled' | 'failed' | 'complete'
export function TransferMeter({ label, value }: { label: string; value: number }) {
  const at = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={at} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ transform: 'scaleX(' + at / 100 + ')' }} />
    </div>
  )
}

export function UploadProgress({
  name,
  progress,
  state,
  labels,
  onStart,
  onCancel,
}: {
  name: string
  progress: number
  state: TransferState
  labels: Record<TransferState, string> & { cancel: string; start: string; retry: string }
  onStart: () => void
  onCancel: () => void
}) {
  const value = state === 'complete' ? 100 : Math.max(0, Math.min(100, Math.round(progress)))
  const sending = state === 'sending'
  const Icon = sending ? X : state === 'ready' ? ArrowUp : RotateCcw
  return (
    <div className="fu-mx mx-transfer" data-phase={state}>
      <div>
        <span className="mx-file" key={state}>
          {state === 'complete' ? <Check /> : <FileText />}
        </span>
        <div>
          <strong>{name}</strong>
          <small role="status">{labels[state]}</small>
        </div>
        <button
          className="mx-icon-button"
          type="button"
          aria-label={sending ? labels.cancel : state === 'ready' ? labels.start : labels.retry}
          onClick={sending ? onCancel : onStart}
        >
          <Icon key={state} />
        </button>
      </div>
      <div>
        <TransferMeter label={name} value={value} />
        <small>{value}%</small>
      </div>
    </div>
  )
}
