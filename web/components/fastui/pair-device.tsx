'use client'

import { MotionIcon } from '@/components/fastui/motion-icons'
import { Check, LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { Button } from '@/components/fastui/button'
import { CopyMark, copyText } from '@/components/fastui/motion'
import { toneSurface } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

/** Expiry is not a status: it follows from expiresAt. */
export type PairDeviceState = 'loading' | 'waiting' | 'connected' | 'failed'

export interface PairDeviceProps extends Omit<ComponentProps<'div'>, 'children'> {
  status: PairDeviceState
  /** Code to type on the new device. A dash is drawn as a gap between groups. */
  code?: string
  /** Date, epoch ms or ISO string. Without it no countdown is shown. */
  expiresAt?: Date | number | string
  /** Name of the device that connected. */
  deviceName?: string
  /** Ask the server for a new code. Set status to loading while it is on its way. */
  onRefresh: () => void
}

export function PairDevice({ status, code = '', expiresAt, deviceName, onRefresh, className, ...props }: PairDeviceProps) {
  const refreshButton = useRef<HTMLButtonElement>(null)
  const refreshing = useRef(false)
  useEffect(() => {
    if (status === 'loading' || !refreshing.current) return
    refreshing.current = false
    if (document.activeElement === document.body) refreshButton.current?.focus()
  })
  const [now, setNow] = useState(() => Date.now())
  const [copied, setCopied] = useState<{ code: string; ok: boolean }>()
  const deadline = expiresAt === undefined ? undefined : new Date(expiresAt).getTime()
  const invalid = status === 'waiting' && (!code.trim() || (deadline !== undefined && !Number.isFinite(deadline)))
  const counting = status === 'waiting' && !invalid && deadline !== undefined && deadline > now

  useEffect(() => {
    if (!counting) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [counting, deadline])

  useEffect(() => {
    if (!copied?.ok) return
    const timer = setTimeout(() => setCopied(undefined), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  const left = status === 'waiting' && !invalid && deadline !== undefined ? Math.max(0, Math.ceil((deadline - now) / 1000)) : undefined
  const expired = left === 0
  const usable = status === 'waiting' && !invalid && !expired
  const result = copied?.code === code ? copied : undefined

  const copy = async () => {
    if (deadline !== undefined && Date.now() >= deadline) {
      setNow(Date.now())
      return
    }
    try {
      await copyText(code)
      setCopied({ code, ok: true })
    } catch {
      setCopied({ code, ok: false })
    }
  }

  const root = cn('w-full max-w-[380px] rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-[var(--fu-pad)] text-center text-[var(--fu-ink)]', className)

  if (status === 'connected') {
    return (
      <div className={root} {...props}>
        <div role="status" className="fu-in flex min-h-[132px] flex-col items-center justify-center">
          <span className={cn('grid size-10 place-items-center rounded-full', toneSurface.success)}><Check aria-hidden strokeWidth={2.5} className="fu-draw size-5" /></span>
          <p className="mt-3 max-w-full break-words text-[length:var(--fu-text)] font-medium leading-5">{deviceName ?? '新设备'} 已连接</p>
          <p className="text-[length:var(--fu-text)] leading-5 text-[var(--fu-ink-2)]">现在可以给它派任务了</p>
        </div>
      </div>
    )
  }

  const message =
    status === 'loading' ? '正在生成配对码'
    : status === 'failed' || invalid ? '没拿到配对码，请再试一次'
    : expired ? '这组码过期了，换一组再试'
    : result && !result.ok ? '没复制成，请照着上面手动输入'
    : '等待设备连接'

  return (
    <div className={root} {...props}>
      {status === 'failed' || invalid ? null : status === 'loading' ? (
        <div aria-hidden className="fu-shimmer flex justify-center gap-1.5 sm:gap-2">
          {Array.from({ length: 6 }, (_, i) => <span key={i} className="h-10 w-8 min-w-0 rounded-[var(--fu-r-control)] bg-[var(--fu-fill)]" />)}
        </div>
      ) : (
        <>
          {!expired && <span data-snapshot-omit className="sr-only">配对码 {Array.from(code).join(' ')}</span>}
          <div aria-hidden className={cn('flex items-center justify-center gap-1.5 sm:gap-2', expired && 'text-[var(--fu-ink-3)] line-through')}>
            {Array.from(code).map((char, i) =>
              char === '-' || char === ' ' ? (
                <span key={i} className="h-0.5 w-2 shrink-0 rounded-full bg-[var(--fu-ink-3)]" />
              ) : (
                <span key={i} className="grid h-10 w-8 min-w-0 place-items-center rounded-[var(--fu-r-control)] bg-[var(--fu-side)] shadow-[inset_0_0_0_1px_var(--fu-line)] font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-page)] font-medium"><span key={char} className="fu-roll" data-snapshot-omit>{char}</span></span>
              ),
            )}
          </div>
        </>
      )}
      <p className={cn('flex flex-wrap items-center justify-center gap-x-2 text-[length:var(--fu-text-2)] leading-5 text-[var(--fu-ink-2)]', status !== 'failed' && 'mt-4')}>
        {(usable || status === 'loading') && <LoaderCircle aria-hidden className="fu-spin size-3.5 shrink-0" />}
        {/* The countdown stays outside the live region so it is not read out every second. */}
        <span role="status">{message}</span>
        {usable && left !== undefined && <span suppressHydrationWarning className="whitespace-nowrap tabular-nums">{left > 60 ? `${Math.ceil(left / 60)} 分钟内有效` : `还剩 ${left} 秒`}</span>}
      </p>
      {/* One button across states, so keyboard focus survives the code expiring. */}
      <Button
        ref={refreshButton}
        variant={usable ? 'secondary' : 'primary'}
        className="mt-4"
        loading={status === 'loading'}
        icon={usable ? <CopyMark done={!!result?.ok} /> : <MotionIcon name="sync" className="size-4" />}
        onClick={usable ? copy : () => { refreshing.current = document.activeElement === refreshButton.current; onRefresh() }}
      >
        {usable ? (result?.ok ? '已复制' : '复制配对码') : status === 'failed' || invalid ? '再试一次' : '换一组'}
      </Button>
    </div>
  )
}
