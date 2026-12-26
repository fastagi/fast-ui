import { RotateCcw } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Tabs } from '@/components/fastui/tabs'
import { kit, kitSource, useKit, type KitInfo } from '../kit-index'
import { kitMarkdown } from '../pages'
import { Link } from '../router'
import { Boundary } from './boundary'
import { Code, LazyCode } from './code'
import { CopyButton } from './copy'
import { ForAI } from './for-ai'
import { Install } from './install'
import { LibraryCard } from './library-card'
import { Neighbors } from './neighbors'

const ordered = kit.map((doc) => ({ href: `/kit/${doc.slug}`, title: doc.title, name: doc.name }))
const Preview = ({ slug }: { slug: string }) => useKit(slug).render()
const Usage = ({ slug }: { slug: string }) => <Code code={useKit(slug).code} file="example.tsx" className="max-h-[520px]" />

export function KitPage({ doc }: { doc: KitInfo }) {
  const [run, setRun] = useState(0)
  const file = `components/kit/${doc.slug}-clean.tsx`
  return (
    <article>
      <p className="text-[13px] text-[var(--fu-ink-3)]"><Link href="/kit">通用组件</Link></p>
      <h1 className="mt-1 text-[20px] font-medium leading-7 tracking-[-0.01em]">{doc.title}<span className="ml-2 text-[13px] font-normal text-[var(--fu-ink-3)]">{doc.name}</span></h1>
      <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{doc.summary}</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="ghost" icon={<RotateCcw aria-hidden className="size-3.5" />} onClick={() => setRun(run + 1)}>重播</Button>
        <ForAI path={`/kit/${doc.slug}`} markdown={() => kitMarkdown(doc)} />
        <CopyButton size="md" variant="primary" text={() => kitSource(doc.slug)} label="复制代码" />
      </div>
      <Tabs
        className="-mt-8"
        label="查看方式"
        items={[
          { value: 'preview', label: '预览', content: (
            <div className="flex min-h-[420px] items-center justify-center rounded-[14px] bg-[var(--fu-side)] p-6 shadow-[inset_0_0_0_0.5px_var(--fu-line)]">
              <Boundary key={run}><div data-kit={doc.slug} className="flex w-full justify-center"><Suspense><Preview slug={doc.slug} /></Suspense></div></Boundary>
            </div>
          ) },
          { value: 'usage', label: '用法代码', content: <Suspense><Usage slug={doc.slug} /></Suspense> },
          { value: 'source', label: '组件源码', content: <LazyCode load={() => kitSource(doc.slug)} file={file} className="h-[600px]" /> },
        ]}
      />
      <section className="mt-12">
        <h2 className="mb-3 text-[15px] font-medium">安装</h2>
        <Install item={`${doc.slug}-clean`} />
      </section>
      <p className="mt-4 text-[12px] leading-[18px] text-[var(--fu-ink-2)]">
        组件文件来自开源项目，MIT 协议，内容没有改动。安装时会一起带上许可文件，请保留它。
      </p>
      <Neighbors items={ordered} href={`/kit/${doc.slug}`} />
    </article>
  )
}

export function KitHome() {
  return (
    <>
      <h1 className="text-[20px] font-medium leading-[1.4] tracking-[-0.01em]">通用组件</h1>
      <p className="mb-6 mt-1 max-w-[46em] text-[13px] leading-5 text-[var(--fu-ink-2)]">{kit.length} 个按钮、表单、弹层这类常用组件，搭页面时直接拿来用。来自开源项目，MIT 协议。</p>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-3 p-0">
        {kit.map((doc, i) => <LibraryCard key={doc.slug} eager={i < 12} href={`/kit/${doc.slug}`} title={doc.title} name={doc.name} summary={doc.summary} code={() => kitSource(doc.slug)} width={400}><div className="flex w-full justify-center"><Suspense><Preview slug={doc.slug} /></Suspense></div></LibraryCard>)}
      </ul>
    </>
  )
}
