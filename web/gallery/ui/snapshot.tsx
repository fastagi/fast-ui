import { catalogPath } from '../mount'
import { settleKitSnapshot } from './kit-snapshot'
import { useEnglish } from '../locale'
import * as Dialog from '@radix-ui/react-dialog'
import { Camera, Download, Image, X } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Button } from '@/components/fastui/button'
import { useLook } from '../look'
import { materials, resolveLook, type Look } from '../theme-design'
import { CopyButton } from './copy'

type Shot = { blob: Blob; context: string; width: number; height: number }
type Props = { settings?: string; target: RefObject<HTMLElement | null>; title: string; name: string }

export function designContext(title: string, look: Look, width: number, height: number, path: string, en = false) {
  const finish = en ? 'Border ' + ['light','regular','strong'][look.edge] + ' · Elevation ' + ['flat','subtle','raised'][look.depth]
    : '描边 ' + ['轻薄','常规','清晰'][look.edge] + ' · 阴影 ' + ['平面','轻投影','悬浮'][look.depth]
  if (path === '/glass' || path.startsWith('/components/glass-')) {
    return ['FastUI · ' + title, path, width + ' × ' + height + ' CSS px', finish,
      en ? 'Liquid Glass components · local styles only' : '液态玻璃组件 · 仅局部样式',
      en ? 'Panel radius 22px · Buttons 36 / 44px' : '面板圆角 22px · 按钮高度 36 / 44px',
    ].join('\n')
  }
  const { colors, shape } = resolveLook(look)
  if (en) return [
    'FastUI · ' + title, path, width + ' × ' + height + ' CSS px', finish,
    [look.theme, look.dark ? 'dark' : 'light', look.scale + '%', ['solid', 'tint', 'glass'][look.material]].join(' · '),
    'Accent ' + colors.primary + ' · Surface ' + colors.surface + ' · Text ' + colors.ink + ' · Divider ' + colors.line,
    'Control radius ' + shape['r-control'] + 'px · Type ' + shape.text + 'px · Button height ' + shape.h + 'px',
  ].join('\n')
  return [
    'FastUI · ' + title, path, width + ' × ' + height + ' CSS px', finish,
    [look.theme, look.dark ? '深色' : '浅色', look.scale + '%', materials[look.material]].join(' · '),
    '主色 ' + colors.primary + ' · 表面 ' + colors.surface + ' · 文字 ' + colors.ink + ' · 分隔线 ' + colors.line,
    '控件圆角 ' + shape['r-control'] + 'px · 字号 ' + shape.text + 'px · 按钮高度 ' + shape.h + 'px',
  ].join('\n')
}

function ImageResult({ shot, name }: { shot: Shot; name: string }) {
  const en = useEnglish()
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    const src = URL.createObjectURL(shot.blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [shot])
  const copy = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': shot.blob })])
      setStatus('copied')
    } catch { setStatus('failed') }
  }
  return <>
    {url && <img className="mx-auto max-h-[45dvh] rounded-lg border border-[var(--fu-line)] object-contain" src={url} alt={en ? 'FastUI image preview' : '待分享的 FastUI 截图'} />}
    <details className="my-4 text-[13px] text-[var(--fu-ink-2)]">
      <summary className="cursor-pointer">{en ? 'Design details' : '设计信息'} · {shot.width} × {shot.height} px</summary>
      <p className="mt-2 whitespace-pre-wrap break-words leading-6">{shot.context}</p>
    </details>
    <div role="status" className="text-sm">{en ? status === 'failed' ? 'Download the PNG instead. Clipboard access is unavailable.' : status === 'copied' ? 'Image copied. Paste it into your agent conversation.' : '' : status === 'failed' ? '浏览器无法复制图片，请下载后添加到对话。' : status === 'copied' ? '图片已复制，可以粘贴到 Agent 或其他 AI 对话。' : ''}</div>
    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
      {url && <Button asChild variant="ghost"><a className="gap-1.5" href={url} download={'FastUI-' + name + '.png'}><Download size={15} aria-hidden />{en ? 'Download PNG' : '下载 PNG'}</a></Button>}
      <CopyButton size="md" label={en ? 'Copy details' : '复制设计信息'} text={shot.context} />
      <Button icon={<Image />} onClick={copy}>{en ? 'Copy image' : '复制图片'}</Button>
    </div>
  </>
}

export function Snapshot({ target, title, name, settings }: Props) {
  const en = useEnglish()
  const look = useLook()
  const generation = useRef(0)
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<Shot | 'busy' | 'error'>('busy')
  useEffect(() => () => { generation.current++ }, [])
  async function capture() {
    const current = ++generation.current
    setResult('busy')
    const node = target.current
    try {
      if (!node || node.querySelector('[data-private]') ||
        Array.from(node.querySelectorAll('input[type=password]')).some((field) => !field.closest('[data-snapshot-omit]'))) throw Error()
      const { width, height } = node.getBoundingClientRect()
      if (!width || !height || width * height > 16_000_000) throw Error()
      // Tight framing for a single control. Keep the whole frame for composed screens.
      const bounds = node.getBoundingClientRect()
      const box = node.querySelector('[data-snapshot-example] > :only-child')?.getBoundingClientRect()
      const crop = box && box.width > 0 && box.height > 0 && box.width < width - 48 && box.height < height - 48
        ? { left: box.left - bounds.left - 24, top: box.top - bounds.top - 24, width: box.width + 48, height: box.height + 48 }
        : undefined
      const w = Math.round(crop?.width ?? width)
      const h = Math.round(crop?.height ?? height)
      const marks = new Set(Array.from(node.querySelectorAll('.fu-agent-custom [data-sprite]'), el => el.getAttribute('data-sprite')))
      const avatars = marks.size ? 'AgentSprite · ' + [...marks].join(', ') : undefined
      const context = [designContext(title, look, w, h, catalogPath(location.pathname), en), settings, avatars].filter(Boolean).join('\n')
      const [{ toBlob }] = await Promise.all([import('html-to-image'), document.fonts?.ready])
      if (current !== generation.current) return
      let blob = await toBlob(node, {
        skipFonts: true, pixelRatio: Math.min(2, Math.sqrt(16_000_000 / (width * height))),
        backgroundColor: resolveLook(look).colors.surface,
        style: { margin: '0', minHeight: '0', maxWidth: 'none' },
        exclude: ['[data-snapshot-omit]', 'iframe', 'video', 'script', 'style'],
        onClone: ({ root }) => settleKitSnapshot(root),
        onCloneNode(original, copy) {
          if (original.classList.contains('ui-lc-bubble')) {
            const unit = (original.closest<HTMLElement>('.ui-lc')?.clientWidth ?? 0) / 320
            const x = Number(original.style.getPropertyValue('--x'))
            const y = Number(original.style.getPropertyValue('--y'))
            if (unit) copy.style.translate = (unit * x) + 'px ' + (unit * y) + 'px'
          }
          // Reusable unpainted SVG geometry inherits fill from each <use> instance.
          // Inlining the definition's computed black fill also blacks out luminance masks.
          if (original instanceof SVGElement && original.closest('defs > g[id]') &&
            !original.hasAttribute('fill') && !original.style.fill && !original.hasAttribute('class')) {
            copy.style.removeProperty('fill')
          }
          // Fractional font metrics can reflow the final glyph of a single-line label.
          if (!original.classList.contains('fu-label')) return
          const line = parseFloat(getComputedStyle(original).lineHeight)
          if (original.getBoundingClientRect().height <= line + 1) copy.style.whiteSpace = 'nowrap'
        },
        timeout: 10000,
      })
      if (!blob?.size) throw Error()
      if (crop && current === generation.current) {
        const bitmap = await createImageBitmap(blob)
        try {
          const canvas = document.createElement('canvas')
          const scale = bitmap.width / width
          canvas.width = Math.round(w * scale)
          canvas.height = Math.round(h * scale)
          const ctx = canvas.getContext('2d')
          if (!ctx) throw Error()
          ctx.drawImage(bitmap, -Math.round(crop.left * scale), -Math.round(crop.top * scale))
          blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve))
          if (!blob?.size) throw Error()
        } finally { bitmap.close() }
      }
      if (current === generation.current) setResult({ blob, context, width: w, height: h })
    } catch {
      if (current === generation.current) setResult('error')
    }
  }
  return <Dialog.Root open={open} onOpenChange={(next) => {
    setOpen(next)
    if (next) void capture()
    else { generation.current++; setResult('busy') }
  }}>
    <Dialog.Trigger asChild>
      <Button aria-label={en ? 'Capture for AI' : '截图给 AI'} title={en ? 'Capture for AI' : '截图给 AI'} size="icon" variant="ghost" icon={<Camera />} />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fu-veil fixed inset-0 z-40 bg-[var(--fu-veil)]" />
      <Dialog.Content className="fu-float fu-material fixed inset-x-3 top-[6dvh] z-50 mx-auto max-h-[88dvh] max-w-[660px] overflow-auto rounded-[var(--fu-r-card)] bg-[var(--fu-surface)] p-5 [box-shadow:var(--fu-shadow-pop)]">
        <div className="flex items-center justify-between gap-2">
          <Dialog.Title className="font-medium">{en ? 'Capture for AI' : '截图给 AI'} · {title}</Dialog.Title>
          <Dialog.Close asChild><Button aria-label={en ? 'Close preview' : '关闭截图'} size="icon" variant="ghost" icon={<X />} /></Dialog.Close>
        </div>
        <Dialog.Description className="mb-4 mt-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">
          {en ? 'Generated locally. Detached overlays and marked private fields are omitted. Check for sensitive information before sharing.' : '仅在本地生成预览区图片，不含外部浮层与标记为私密的字段。发送前请检查输入内容和敏感信息。'}
        </Dialog.Description>
        {result === 'busy' ? <p role="status">{en ? 'Creating preview…' : '正在生成图片…'}</p> : result === 'error'
          ? <p role="alert">{en ? 'Capture unavailable. Check for protected fields or an oversized preview.' : '无法生成截图，请检查是否含受保护的输入框或预览区域过大。'}</p>
          : <ImageResult shot={result} name={name} />}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
