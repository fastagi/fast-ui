import { useEnglish } from '../locale'
import { useMemo, useState, type ReactNode } from 'react'
import { entries, sourceOf, type Entry } from '../catalog'
import type { ComponentDoc, Controls, Values } from '../doc'
import { componentMarkdown } from '../pages'
import { defaultsOf, docItems } from '../site'
import { Boundary } from './boundary'
import { Code } from './code'
import { ControlPanel } from './controls'
import { ForAI } from './for-ai'
import { Install } from './install'
import { Mentions } from './mentions'
import { PreviewStage } from './preview-stage'
import { Neighbors } from './neighbors'

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-6">
      <h2 className="mb-3 text-[15px] font-medium">{title}</h2>
      {children}
    </section>
  )
}

const Bullets = ({ items, slug }: { items: string[]; slug: string }) => (
  <ul className="m-0 flex list-disc flex-col gap-1.5 pl-4 text-[13px] leading-5 text-[var(--fu-ink-2)] marker:text-[var(--fu-ink-3)]">{items.map((item) => <li key={item}><Mentions except={slug}>{item}</Mentions></li>)}</ul>
)

const ordered = entries.filter((entry) => entry.doc).map((entry) => ({ href: `/components/${entry.slug}`, title: entry.title, name: entry.name }))

export function ComponentPage({ entry, doc }: { entry: Entry; doc: ComponentDoc }) {
  const initial = useMemo(() => defaultsOf(doc.controls), [doc])
  const [values, setValues] = useState(initial)
  const [reset, setReset] = useState(0)
  const restart = doc.restartOn ?? Object.keys(doc.controls)
  const instance = JSON.stringify([entry.slug, reset, ...restart.map((key) => values[key])])
  const locale = useEnglish() ? 'en' : 'zh-CN'
  const code = doc.code(values, locale)
  const hasControls = Object.keys(doc.controls).length > 0
  const changed = JSON.stringify(values) !== JSON.stringify(initial)

  return (
    <article>
      <PreviewStage
        settings={entry.module.id === 'glass' ? entry.name + ' · Liquid Glass · ' + values.tone : Object.entries(doc.controls).filter(([, control]) => control.type !== 'text')
          .map(([key]) => key + '=' + values[key]).join(' · ')}
        title={entry.title} name={entry.name} summary={doc.summary}
        ai={<ForAI path={`/components/${entry.slug}`} markdown={() => componentMarkdown(entry, code)} />}
        file={`components/fastui/${doc.source}.tsx`} source={() => sourceOf(doc)} copyExample={code}
        example={<Code code={code} file="example.tsx" className="max-h-[520px]" />}
        controls={hasControls && <ControlPanel controls={doc.controls} values={values} onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }) as Values<Controls>)} />}
        reset={changed ? () => { setValues(initial); setReset((n) => n + 1) } : undefined}
      >
        <Boundary key={instance}><div data-snapshot-example className="flex w-full justify-center">{doc.render(values, locale, (patch) => setValues((v) => ({ ...v, ...patch }) as Values<Controls>))}</div></Boundary>
      </PreviewStage>

      <Section id="install" title="安装"><Install item={docItems(doc)} /></Section>

      <div id="when" className="grid scroll-mt-6 gap-x-12 md:grid-cols-2">
        <Section id="when-yes" title="什么时候用"><Bullets items={doc.whenToUse} slug={entry.slug} /></Section>
        <Section id="when-not" title="什么时候不用"><Bullets items={doc.whenNot} slug={entry.slug} /></Section>
      </div>

      {doc.examples?.length ? (
        <Section id="examples" title="更多用法">
          <div className="flex flex-col gap-10">
            {doc.examples.map((example) => (
              <div key={example.title}>
                <h3 className="text-[13px] font-medium">{example.title}</h3>
                {example.note && <p className="mt-1.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{example.note}</p>}
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
                  <div className="flex min-h-[200px] items-center justify-center rounded-[14px] bg-[var(--fu-side)] shadow-[inset_0_0_0_0.5px_var(--fu-line)] p-4 sm:p-6"><Boundary><div className="flex w-full justify-center">{example.render()}</div></Boundary></div>
                  <Code code={example.code} file="example.tsx" className="max-h-[420px]" />
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      <Section id="api" title="参数表">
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
        <Section id="keyboard" title="键盘操作">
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

      <Section id="rules" title="给 AI 的规则"><Bullets items={doc.forAgents} slug={entry.slug} /></Section>
      <Neighbors items={ordered} href={`/components/${entry.slug}`} />
    </article>
  )
}
