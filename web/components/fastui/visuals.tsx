'use client'

import { useEffect, useRef, useState, type ReactNode, type ComponentProps } from 'react'
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import * as Dialog from '@radix-ui/react-dialog'

export function Carousel({ slides, label }: { slides: ReactNode[]; label: string }) {
  const [page, set] = useState(0)
  const index = page % slides.length
  const start = useRef<number | null>(null)
  if (!slides.length) return null
  function move(n: number) {
    set((index + n + slides.length) % slides.length)
  }
  return (
    <section
      aria-label={label}
      className="fu-box fu-carousel"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
      tabIndex={0}
    >
      <div
        className="fu-frame"
        onPointerDown={(e) => {
          start.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerCancel={() => {
          start.current = null
        }}
        onPointerUp={(e) => {
          if (start.current !== null && Math.abs(start.current - e.clientX) > 36)
            move(e.clientX < start.current ? 1 : -1)
          start.current = null
        }}
      >
        <div key={index} className="fu-in">
          {slides[index]}
        </div>
      </div>
      <footer>
        <Button size="icon" variant="ghost" aria-label="−1" onClick={() => move(-1)}>
          <ChevronLeft />
        </Button>
        <output>
          {index + 1} / {slides.length}
        </output>
        <Button size="icon" variant="ghost" aria-label="+1" onClick={() => move(1)}>
          <ChevronRight />
        </Button>
      </footer>
    </section>
  )
}
export function Image(props: ComponentProps<'img'> & { alt: string }) {
  return <img loading="lazy" className="fu-photo" {...props} />
}
type Picture = { src: string; alt: string }
export function ImagePreview({ src, alt, closeLabel }: Picture & { closeLabel: string }) {
  const [zoom, set] = useState(1)
  return (
    <Dialog.Root onOpenChange={() => set(1)}>
      <Dialog.Trigger className="fu-zoom">
        <Image src={src} alt={alt} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fu-curtain" />
        <Dialog.Content className="fu-material fu-tour fu-lightbox" aria-describedby={undefined}>
          <Dialog.Title>{alt}</Dialog.Title>
          <div className="fu-scroll">
            <img src={src} alt={alt} style={{ width: zoom * 100 + '%', maxWidth: 'none' }} />
          </div>
          <div className="fu-flow">
            <Button size="icon" variant="secondary" disabled={zoom === 1} onClick={() => set(zoom - 1)} aria-label="−">
              <Minus />
            </Button>
            {zoom}×
            <Button size="icon" variant="secondary" disabled={zoom === 4} onClick={() => set(zoom + 1)} aria-label="+">
              <Plus />
            </Button>
            <Dialog.Close asChild>
              <Button variant="ghost" aria-label={closeLabel} size="icon">
                <X />
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Annotation({
  src,
  alt,
  label,
  onChange,
}: Picture & { label: string; onChange?: (points: { x: number; y: number }[]) => void }) {
  const [points, set] = useState<{ x: number; y: number }[]>([])
  function update(next: typeof points) {
    set(next)
    onChange?.(next)
  }
  return (
    <div className="fu-stack">
      <button
        type="button"
        className="fu-annotate"
        aria-label={label}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          update([
            ...points,
            e.detail ? { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } : { x: 0.5, y: 0.5 },
          ])
        }}
      >
        <Image src={src} alt={alt} />
        {points.map((p, i) => (
          <span key={i} style={{ left: p.x * 100 + '%', top: p.y * 100 + '%' }}>
            {i + 1}
          </span>
        ))}
      </button>
      <Button variant="secondary" disabled={!points.length} onClick={() => update(points.slice(0, -1))}>
        −1 · {points.length}
      </Button>
    </div>
  )
}
export function Cropper({
  src,
  alt,
  label,
  save,
  onCrop,
}: Picture & { label: string; save: string; onCrop: (blob: Blob) => void }) {
  const image = useRef<HTMLImageElement>(null)
  const [ready, set] = useState(false),
    [zoom, setZoom] = useState(1),
    [x, setX] = useState(50),
    [y, setY] = useState(50)
  function crop() {
    const img = image.current!
    const side = Math.min(img.naturalWidth, img.naturalHeight) / zoom
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = Math.min(2048, Math.round(side))
    canvas
      .getContext('2d')
      ?.drawImage(
        img,
        ((img.naturalWidth - side) * x) / 100,
        ((img.naturalHeight - side) * y) / 100,
        side,
        side,
        0,
        0,
        canvas.width,
        canvas.height,
      )
    canvas.toBlob((b) => {
      if (b) onCrop(b)
    })
  }
  return (
    <div className="fu-stack">
      <div className="fu-crop">
        <img
          ref={image}
          crossOrigin="anonymous"
          style={{
            objectPosition: x + '% ' + y + '%',
            transformOrigin: x + '% ' + y + '%',
            transform: 'scale(' + zoom + ')',
          }}
          src={src}
          alt={alt}
          onLoad={() => set(true)}
          onError={() => set(false)}
        />
      </div>
      <input
        aria-label={label}
        type="range"
        min={1}
        max={3}
        step={0.05}
        value={zoom}
        onChange={(e) => setZoom(+e.target.value)}
      />
      <input aria-label="X" type="range" value={x} onChange={(e) => setX(+e.target.value)} />
      <input aria-label="Y" type="range" value={y} onChange={(e) => setY(+e.target.value)} />
      <Button disabled={!ready} onClick={crop}>
        {save}
      </Button>
    </div>
  )
}
export function DragMove({ children, label }: { children: ReactNode; label: string }) {
  const [pos, set] = useState([0, 0])
  const start = useRef([0, 0])
  function move(el: HTMLElement, x: number, y: number) {
    const host = el.parentElement!
    set([
      Math.max(0, Math.min(x, host.clientWidth - el.offsetWidth)),
      Math.max(0, Math.min(y, host.clientHeight - el.offsetHeight)),
    ])
  }
  return (
    <div className="fu-box fu-drag">
      <button
        type="button"
        aria-label={label}
        style={{ transform: 'translate(' + pos[0] + 'px,' + pos[1] + 'px)' }}
        onKeyDown={(e) => {
          if (!e.key.startsWith('Arrow')) return
          e.preventDefault()
          move(
            e.currentTarget,
            pos[0] + (e.key === 'ArrowLeft' ? -8 : e.key === 'ArrowRight' ? 8 : 0),
            pos[1] + (e.key === 'ArrowUp' ? -8 : e.key === 'ArrowDown' ? 8 : 0),
          )
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          start.current = [e.clientX - pos[0], e.clientY - pos[1]]
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            move(e.currentTarget, e.clientX - start.current[0], e.clientY - start.current[1])
        }}
      >
        {children}
      </button>
    </div>
  )
}
type Media = { src?: string; label: string }
function useLocalSource(src?: string) {
  const [file, set] = useState<File>()
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!file) return
    const local = URL.createObjectURL(file)
    setUrl(local)
    return () => URL.revokeObjectURL(local)
  }, [file])
  return { url: src || url, set }
}
export function AudioPlayer({ src, label }: Media) {
  const { url, set } = useLocalSource(src)
  return (
    <div className="fu-stack">
      {!src && (
        <label className="fu-drop">
          {label}
          <input className="sr-only" type="file" accept="audio/*" onChange={(e) => set(e.target.files?.[0])} />
        </label>
      )}
      <audio aria-label={label} controls preload="metadata" src={url || undefined} />
    </div>
  )
}
export function VideoPlayer({ src, label, captions }: Media & { captions?: string }) {
  const { url, set } = useLocalSource(src)
  return (
    <div className="fu-stack">
      {!src && (
        <label className="fu-drop">
          {label}
          <input className="sr-only" type="file" accept="video/*" onChange={(e) => set(e.target.files?.[0])} />
        </label>
      )}
      <video aria-label={label} controls playsInline preload="metadata" src={url || undefined}>
        {captions && <track kind="captions" src={captions} default />}
      </video>
    </div>
  )
}
export function MotionClip({
  frames,
  children,
  label,
  duration = 420,
}: {
  frames: Keyframe[]
  children: ReactNode
  label: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  function play() {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.getAnimations().forEach((a) => a.cancel())
    el.animate(frames, { duration, easing: frames.some((frame) => frame.easing) ? 'linear' : 'ease-in-out' })
  }
  return (
    <button type="button" className="fu-action" onClick={play}>
      <span ref={ref}>{children}</span>
      {label}
    </button>
  )
}

// Read one animated scale property. The browser animates user-provided content.
// No drawing instructions, external assets or expressions are executed.
export type ScaleTrack = { a: 1; k: { t: number; s?: number[]; e?: number[]; h?: number }[] }
export function scaleKeyframes(track: ScaleTrack, fps: number) {
  const keys = track.k
  if (!Number.isFinite(fps) || fps <= 0 || keys.length < 2)
    throw new RangeError('Expected positive frame rate and two keys')
  const first = keys[0].t
  const length = keys[keys.length - 1].t - first
  const frames = keys.map((key, i) => {
    const value = key.s ?? keys[i - 1]?.e
    if (
      !value ||
      !Number.isFinite(value[0]) ||
      !Number.isFinite(value[1]) ||
      !Number.isFinite(key.t) ||
      (i > 0 && key.t <= keys[i - 1].t)
    )
      throw new RangeError('Expected ordered XY scale keys')
    return {
      offset: (key.t - first) / length,
      transform: 'scale(' + value[0] / 100 + ',' + value[1] / 100 + ')',
      easing: key.h === 1 ? 'steps(1, end)' : 'linear',
    }
  })
  return { frames, duration: (length * 1000) / fps }
}
