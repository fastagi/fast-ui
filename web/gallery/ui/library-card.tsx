import { useEnglish, displayName } from '../locale'
import { descriptions } from '../descriptions'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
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
      const readable = Math.min((frame.current.clientWidth - 24) / inner.current.offsetWidth, Math.max(0.86, scale))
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
  const en = useEnglish()
  if (en) {
    title = displayName(name)
    summary = descriptions[href] ?? summary
  }
  const [near, setNear] = useState(eager)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [state, copy] = useCopy()

  useEffect(() => {
    // Offscreen thumbnails are inert. Release their timers and SVG work after scrolling past.
    const mount = new IntersectionObserver(([entry]) => { setNear(entry.isIntersecting) }, { rootMargin: '300px' })
    const play = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 })
    mount.observe(root.current!)
    play.observe(root.current!)
    return () => { mount.disconnect(); play.disconnect() }
  }, [])

  const playing = visible && (hovered || focused) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <li
      ref={root}
      onPointerEnter={(event) => setHovered(event.pointerType !== 'touch')}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="library-card group/library relative flex min-w-0 flex-col">
      <div inert className="library-sample">
        {near && <Playing value={playing}><Boundary><div className={cn('h-full', !eager && 'fu-in')}><Fit width={width}>{children}</Fit></div></Boundary></Playing>}
      </div>
      <div className="flex items-start gap-2 px-2 pt-2.5 pb-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[14px] leading-5">
            <Link href={href} className="min-w-0 break-words font-medium group-hover/library:text-[var(--fu-on-soft)] after:absolute after:inset-0 after:rounded-[14px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[var(--fu-focus)]">{title}</Link>
            {!en && <span className="min-w-0 truncate font-mono text-[11px] text-[var(--fu-ink-3)]">{name}</span>}
            <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-[var(--fu-on-soft)] opacity-0 transition-opacity group-hover/library:opacity-100 group-focus-within/library:opacity-100" />
          </div>
          <p title={summary} className="mt-0.5 line-clamp-2 text-[13px] leading-5 text-[var(--fu-ink-3)]">{summary}</p>
        </div>
        <button
          type="button"
          onClick={() => copy(code())}
          aria-label={en ? `Copy ${title} code` : `复制${title}的代码`}
          title={en ? 'Copy code' : '复制代码'}
          className="relative z-10 mt-0.5 grid size-8 shrink-0 border border-[var(--fu-line)] cursor-pointer place-items-center rounded-full bg-[var(--fu-surface)] text-[var(--fu-ink-3)] transition-colors duration-[var(--fu-fast)] motion-reduce:transition-none hover:bg-[var(--fu-soft)] hover:text-[var(--fu-on-soft)] active:scale-[0.985] motion-reduce:active:scale-100 pointer-coarse:size-11"
        >
          <CopyMark done={state === 'done'} className={cn('size-3.5', state === 'done' && 'text-[var(--fu-success-fg)]', state === 'failed' && 'text-[var(--fu-danger-fg)]')} />
        </button>
        <span role="status" className="sr-only">{state === 'done' ? '已复制' : state === 'failed' ? '复制失败' : ''}</span>
      </div>
    </li>
  )
}
