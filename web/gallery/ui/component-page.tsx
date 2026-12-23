import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'
import { sourceOf, type Entry } from '../catalog'
import type { ComponentDoc, Controls, Values } from '../doc'
import { Boundary } from './boundary'
import { Code } from './code'
import { ControlPanel } from './controls'
import { CopyButton } from './copy'

const registry = () => `${location.origin}/r`

export const defaultsOf = (controls: Controls) => Object.fromEntries(Object.entries(controls).map(([k, c]) => [k, c.default])) as Values<Controls>

function agentPrompt(entry: Entry, doc: ComponentDoc, code: string) {
  return [
    `在这个项目里使用 FastUI 的 ${entry.name}（${entry.title}）。${doc.summary}`,
    `安装：pnpm dlx shadcn@latest add ${registry()}/${doc.source}.json`,
    `首次使用还要在根布局导入 styles/fastui.css。`,
    `适合：\n${doc.whenToUse.map((x) => `- ${x}`).join('\n')}`,
    `不要：\n${doc.whenNot.map((x) => `- ${x}`).join('\n')}`,
    `规则：\n${doc.forAgents.map((x) => `- ${x}`).join('\n')}`,
    `示例：\n\`\`\`tsx\n${code}\n\`\`\``,
  ].join('\n\n')
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-3 text-[15px] font-medium">{title}</h2>
      {children}
    </section>
  )
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="m-0 flex list-disc flex-col gap-1.5 pl-4 text-[13px] leading-5 text-[var(--fu-ink-2)] marker:text-[var(--fu-ink-3)]">{items.map((item) => <li key={item}>{item}</li>)}</ul>
)

export function ComponentPage({ entry, doc }: { entry: Entry; doc: ComponentDoc }) {
  const initial = useMemo(() => defaultsOf(doc.controls), [doc])
  const [values, setValues] = useState(initial)
  const [tab, setTab] = useState<'preview' | 'usage' | 'source'>('preview')
  const [run, setRun] = useState(0)
  const code = doc.code(values)
  const source = sourceOf(doc)
  const install = `pnpm dlx shadcn@latest add ${registry()}/${doc.source}.json`
  const hasControls = Object.keys(doc.controls).length > 0
  const changed = JSON.stringify(values) !== JSON.stringify(initial)
  const tabs = [['preview', '预览'], ['usage', '用法代码'], ['source', '组件源码']] as const

  return (
    <article>
      <p className="text-[13px] text-[var(--fu-ink-3)]">{entry.module.title}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <h1 className="text-[20px] font-medium leading-7 tracking-[-0.01em]">{entry.title}</h1>
        <span className="text-[13px] text-[var(--fu-ink-3)]">{entry.name}</span>
      </div>
      <p className="mt-0.5 max-w-[46em] text-[13px] leading-5 text-[var(--fu-ink-2)]">{doc.summary}</p>

      <div className="mt-4 flex max-w-full items-center gap-2 rounded-[8px] bg-[var(--fu-fill)] py-0.5 pl-3 pr-0.5 sm:w-fit">
        <code className="overflow-x-auto whitespace-nowrap font-[family-name:var(--fu-mono)] text-[12px]">{install}</code>
        <CopyButton text={install} size="icon" variant="ghost" label="复制安装命令" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="查看方式" className="relative flex rounded-[8px] bg-[var(--fu-soft)] p-0.5">
          <span aria-hidden className="absolute inset-y-0.5 left-0.5 w-20 rounded-[6px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)] transition-transform duration-[260ms] ease-[var(--fu-ease)] motion-reduce:transition-none" style={{ transform: `translateX(${tabs.findIndex(([id]) => id === tab) * 100}%)` }} />
          {tabs.map(([id, label], i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls="stage"
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              onKeyDown={(e) => {
                const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                if (!step) return
                const next = tabs[(i + step + tabs.length) % tabs.length][0]
                setTab(next)
                document.getElementById(`tab-${next}`)?.focus()
              }}
              className={cn('relative h-7 w-20 cursor-pointer rounded-[6px] text-[13px] font-medium text-[var(--fu-ink-2)] transition-colors hover:text-[var(--fu-ink)] pointer-coarse:h-11', tab === id && 'text-[var(--fu-ink)]')}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="ghost" icon={<RotateCcw aria-hidden className="size-3.5" />} onClick={() => { setRun(run + 1); setTab('preview') }}>重播</Button>
          <CopyButton size="md" text={agentPrompt(entry, doc, code)} label="复制给 AI" />
          <CopyButton size="md" variant="primary" text={tab === 'source' ? source : code} label={tab === 'source' ? '复制源码' : '复制代码'} />
        </div>
      </div>

      <div id="stage" role="tabpanel" aria-labelledby={`tab-${tab}`} className={cn('mt-3 grid grid-cols-[minmax(0,1fr)] gap-3', tab !== 'source' && hasControls && 'lg:grid-cols-[minmax(0,1fr)_248px]')}>
        {/* Kept mounted so switching tabs does not lose the preview's state. */}
        <div hidden={tab !== 'preview'} className="min-h-[420px] rounded-[14px] bg-[var(--fu-bg)] shadow-[inset_0_0_0_0.5px_var(--fu-line)] p-4 sm:p-8">
          <div className="flex min-h-full items-center justify-center">
            <Boundary key={`${run}-${JSON.stringify(values)}`}><div className="flex w-full justify-center">{doc.render(values)}</div></Boundary>
          </div>
        </div>
        {tab === 'usage' && <Code code={code} file="example.tsx" className="h-[480px]" />}
        {tab === 'source' && <Code code={source} file={`components/fastui/${doc.source}.tsx`} className="h-[600px]" />}
        {tab !== 'source' && hasControls && (
          <aside aria-label="参数" className="rounded-[14px] bg-[var(--fu-surface)] p-4 [box-shadow:var(--fu-shadow)]">
            <div className="mb-3 flex h-6 items-center gap-2 text-[13px] font-medium">
              <SlidersHorizontal aria-hidden className="size-3.5" />
              参数
              {changed && <Button variant="ghost" size="sm" className="-mr-2 ml-auto" onClick={() => setValues(initial)}>还原</Button>}
            </div>
            <ControlPanel controls={doc.controls} values={values} onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }) as Values<Controls>)} />
          </aside>
        )}
      </div>

      <div className="grid gap-x-12 md:grid-cols-2">
        <Section title="什么时候用"><Bullets items={doc.whenToUse} /></Section>
        <Section title="什么时候不用"><Bullets items={doc.whenNot} /></Section>
      </div>

      {doc.examples?.length ? (
        <Section title="更多用法">
          <div className="flex flex-col gap-10">
            {doc.examples.map((example) => (
              <div key={example.title}>
                <h3 className="text-[13px] font-medium">{example.title}</h3>
                {example.note && <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{example.note}</p>}
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
                  <div className="flex min-h-[200px] items-center justify-center rounded-[14px] bg-[var(--fu-bg)] shadow-[inset_0_0_0_0.5px_var(--fu-line)] p-4 sm:p-6"><Boundary><div className="flex w-full justify-center">{example.render()}</div></Boundary></div>
                  <Code code={example.code} file="example.tsx" className="max-h-[420px]" />
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="参数表">
        <div className="flex flex-col gap-8">
          {doc.api.map((table) => (
            <div key={table.component}>
              <h3 className="mb-2 font-[family-name:var(--fu-mono)] text-sm font-medium">{table.component}</h3>
              <div className="overflow-x-auto rounded-[10px] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]">
                <table className="w-full min-w-[640px] border-collapse text-left text-[13px] [&_td]:border-t [&_td]:border-[var(--fu-line)] [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:align-top [&_th]:px-3.5 [&_th]:py-2 [&_th]:font-normal [&_th]:text-[var(--fu-ink-3)]">
                  <thead><tr><th>名称</th><th>类型</th><th>默认</th><th>说明</th></tr></thead>
                  <tbody>
                    {table.props.map((prop) => (
                      <tr key={prop.name}>
                        <td className="whitespace-nowrap font-[family-name:var(--fu-mono)] text-[12px]">{prop.name}</td>
                        <td className="max-w-[280px] font-[family-name:var(--fu-mono)] text-[12px] text-[var(--fu-ink-2)]">{prop.type}</td>
                        <td className="font-[family-name:var(--fu-mono)] text-[12px] text-[var(--fu-ink-2)]">{prop.default ?? '无'}</td>
                        <td className="leading-6">{prop.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {doc.keyboard?.length ? (
        <Section title="键盘操作">
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-[13px]">
            {doc.keyboard.map((row) => (
              <div key={row.keys} className="contents">
                <dt><kbd className="rounded-md bg-[var(--fu-fill)] px-2 py-1 font-[family-name:var(--fu-mono)] text-[12px]">{row.keys}</kbd></dt>
                <dd className="m-0">{row.action}</dd>
              </div>
            ))}
          </dl>
        </Section>
      ) : null}

      <Section title="给 AI 的规则"><Bullets items={doc.forAgents} /></Section>
    </article>
  )
}
