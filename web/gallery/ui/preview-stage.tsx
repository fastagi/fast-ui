import { useEnglish, translate, displayName } from '../locale'
import { Snapshot } from './snapshot'
import { descriptions } from '../descriptions'
import { usePath } from '../router'
import * as Tabs from '@radix-ui/react-tabs'
import { CodeXml, Eye, FileCode2, Grid2X2, Monitor, RotateCcw, SlidersHorizontal, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'
import { Boundary } from './boundary'
import { LazyCode } from './code'
import { CopyButton } from './copy'

const views = [
  ['preview', '预览', Eye],
  ['usage', '用法代码', CodeXml],
  ['source', '组件源码', FileCode2],
] as const
const tool = 'grid size-8 cursor-pointer place-items-center rounded-lg text-[var(--fu-ink-2)] hover:bg-[var(--fu-fill)] aria-pressed:bg-[var(--fu-soft)] aria-pressed:text-[var(--fu-on-soft)] pointer-coarse:size-11'

type StageProps = {
  settings?: string
  title: string
  name: string
  summary: string
  ai: ReactNode
  copyExample: string | (() => Promise<string>)
  source: () => Promise<string>
  file: string
  example: ReactNode
  controls?: ReactNode
  reset?: () => void
  children: ReactNode
}

/** One active view, with the live example kept mounted while inspecting its code. */
export function PreviewStage({ settings, title, name, summary, ai, copyExample, source, file, example, controls, reset, children }: StageProps) {
  const en = useEnglish()
  const path = usePath()
  if (en) {
    title = displayName(name)
    summary = descriptions[path.replace(/\/$/, '')] ?? summary
  }
  const [view, setView] = useState('preview')
  const [run, setRun] = useState(0)
  const [narrow, setNarrow] = useState(false)
  const [dots, setDots] = useState(false)
  const [width, setWidth] = useState(0)
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(content.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-[1_1_360px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="gallery-title">{title}</h1>
            <span className="font-mono text-[13px] text-[var(--fu-ink-3)]">{name}</span>
          </div>
          <p className="mt-2 max-w-[44em] text-sm leading-6 text-[var(--fu-ink-2)]">{summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {ai}
          <CopyButton size="md" variant="primary" text={view === 'source' ? source : copyExample}
            label={en ? view === 'source' ? 'Copy source' : 'Copy example' : view === 'source' ? '复制源码' : '复制用法'} />
        </div>
      </div>
      <Tabs.Root value={view} onValueChange={setView} className="example-frame">
        <div className="example-toolbar">
          <Tabs.List aria-label={en ? 'View' : '查看方式'} className="flex gap-4 sm:gap-6">
            {views.map(([key, label, Icon]) => (
              <Tabs.Trigger key={key} value={key} className="example-tab">
                <Icon size={15} aria-hidden />{en ? translate(label) : label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <div className="ml-auto flex items-center gap-1">
            {view === 'preview' && (
              <>
                <span className="mr-2 font-mono text-xs text-[var(--fu-ink-3)]">{width > 0 && `${width} px`}</span>
                <div role="group" aria-label={en ? 'Preview width' : '预览宽度'} className="flex gap-0.5">
                  <button type="button" className={tool} title={en ? 'Fit width' : '自适应宽度'} aria-label={en ? 'Fit width' : '自适应宽度'} aria-pressed={!narrow} onClick={() => setNarrow(false)}><Monitor size={16} /></button>
                  <button type="button" className={tool} title={en ? 'Limit to 360 px' : '限制为 360 px'} aria-label={en ? 'Limit to 360 px' : '限制为 360 px'} aria-pressed={narrow} onClick={() => setNarrow(true)}><Smartphone size={16} /></button>
                </div>
                <button type="button" className={tool} title={en ? 'Dot grid' : '点阵背景'} aria-label={en ? 'Dot grid' : '点阵背景'} aria-pressed={dots} onClick={() => setDots(!dots)}><Grid2X2 size={15} /></button>
                <Snapshot settings={settings} target={content} name={name} title={title} />
                <span aria-hidden className="mx-1 h-4 w-px bg-[var(--fu-line)]" />
              </>
            )}
            <button type="button" title={en ? 'Replay' : '重播'} aria-label={en ? 'Replay' : '重播'} className={tool} onClick={() => { setRun((n) => n + 1); setView('preview') }}><RotateCcw size={15} /></button>
          </div>
        </div>
        <div className={cn('example-body', controls && view !== 'source' && 'has-controls')}>
          <Tabs.Content forceMount hidden={view !== 'preview'} value="preview" className={cn('example-canvas', dots && 'preview-grid')}>
            <div ref={content} className={cn('mx-auto flex min-h-full w-full items-center justify-center py-10', narrow && 'max-w-[360px] outline outline-dashed outline-[var(--fu-meter)] bg-[var(--fu-bg)]')}>
              <Boundary key={run}>{children}</Boundary>
            </div>
          </Tabs.Content>
          <Tabs.Content value="usage" className="example-code min-w-0">{view === 'usage' && example}</Tabs.Content>
          <Tabs.Content value="source" className="example-code min-w-0"><LazyCode load={source} file={file} className="max-h-[620px]" /></Tabs.Content>
          {controls && view !== 'source' && (
            <aside aria-label={en ? 'Parameters' : '参数'} className="example-parameters">
              <div className="mb-4 flex min-h-7 items-center gap-2 text-[14px] font-medium">
                <SlidersHorizontal size={15} aria-hidden />{en ? 'Parameters' : '参数'}
                <Button variant="ghost" size="sm" className="-mr-2 ml-auto" disabled={!reset} onClick={reset}>{en ? 'Reset' : '还原'}</Button>
              </div>
              {controls}
            </aside>
          )}
        </div>
        {view === 'preview' && <div className="example-code example-inline">{example}</div>}
      </Tabs.Root>
    </>
  )
}
