import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CopyMark } from '@/components/fastui/motion'
import { cn } from '@/lib/utils'
import { Playing } from '../live'
import { Link } from '../router'
import { Boundary } from './boundary'
import { useCopy } from './copy'

/** Shrinks a preview until it fits its frame. Never enlarges, and keeps the smallest size it needed so moving previews stay calm. */
function Fit({ children, width }: { children: ReactNode; width?: number }) {
  const frame = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const tallest = useRef(0)
  const [fit, setFit] = useState({ scale: 1, top: false })
  useEffect(() => {
    const measure = () => {
      if (!frame.current || !inner.current) return
      tallest.current = Math.max(tallest.current, inner.current.offsetHeight)
      const scale = Math.min(1, (frame.current.clientHeight - 24) / tallest.current, (frame.current.clientWidth - 32) / inner.current.offsetWidth)
      // Below this the words stop being readable, so the rest fades out at the bottom instead.
      const readable = Math.max(0.58, scale)
      setFit((old) => (old.scale === readable && old.top === scale < readable ? old : { scale: readable, top: scale < readable }))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(frame.current!)
    observer.observe(inner.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className={cn('flex h-full justify-center overflow-hidden [&_*]:[scrollbar-width:none]', fit.top ? 'items-start pt-5 [mask-image:linear-gradient(#000_78%,transparent)]' : 'items-center')}>
      <div ref={inner} className={cn('flex shrink-0 justify-center', fit.top ? 'origin-top' : 'origin-center')} style={{ width: width ?? 300, transform: `scale(${fit.scale})` }}>{children}</div>
    </div>
  )
}

export interface LibraryCardProps {
  href: string
  title: string
  name: string
  summary: string
  /** What the round button copies. */
  code: () => string | Promise<string>
  /** Width the preview is laid out at before it is scaled down. */
  width?: number
  /** For the first rows: there from the start, without the fade. */
  eager?: boolean
  children: ReactNode
}

export function LibraryCard({ href, title, name, summary, code, width, eager = false, children }: LibraryCardProps) {
  const root = useRef<HTMLLIElement>(null)
  const [near, setNear] = useState(eager)
  const [playing, setPlaying] = useState(false)
  const [state, copy] = useCopy()

  useEffect(() => {
    // Mounted a little early, played only on screen, so a long page stays light.
    const mount = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); mount.disconnect() } }, { rootMargin: '300px' })
    const play = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches), { threshold: 0.35 })
    mount.observe(root.current!)
    play.observe(root.current!)
    return () => { mount.disconnect(); play.disconnect() }
  }, [])

  return (
    <li ref={root} className="group relative flex flex-col rounded-[14px] bg-[var(--fu-surface)] p-1.5 [box-shadow:var(--fu-shadow)] transition-[box-shadow] duration-200 hover:[box-shadow:var(--fu-shadow-hover)]">
      <div inert className="h-[208px] rounded-[9px] bg-[var(--fu-side)] shadow-[inset_0_0_0_0.5px_var(--fu-line)]">
        {near && <Playing value={playing}><Boundary><div className={cn('h-full', !eager && 'fu-in')}><Fit width={width}>{children}</Fit></div></Boundary></Playing>}
      </div>
      <div className="flex items-center gap-3 py-2.5 pl-2.5 pr-1.5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] leading-5">
            <Link href={href} className="font-medium after:absolute after:inset-0 after:rounded-[14px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[var(--fu-focus)]">{title}</Link>
            <span className="ml-1.5 text-[var(--fu-ink-3)]">{name}</span>
          </div>
          <p title={summary} className="line-clamp-2 min-h-9 text-[12px] leading-[18px] text-[var(--fu-ink-2)]">{summary}</p>
        </div>
        <button
          type="button"
          onClick={() => copy(code())}
          aria-label={`复制${title}的代码`}
          title="复制代码"
          className="relative z-10 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--fu-surface)] text-[var(--fu-ink-2)] [box-shadow:var(--fu-shadow)] transition-[color,box-shadow,transform] duration-150 hover:text-[var(--fu-ink)] hover:[box-shadow:var(--fu-shadow-hover)] active:scale-90 pointer-coarse:size-11"
        >
          <CopyMark done={state === 'done'} className={cn('size-3.5', state === 'done' && 'text-[var(--fu-success-fg)]', state === 'failed' && 'text-[var(--fu-danger-fg)]')} />
        </button>
        <span role="status" className="sr-only">{state === 'done' ? '已复制' : state === 'failed' ? '复制失败' : ''}</span>
      </div>
    </li>
  )
}
