import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Tabs } from '@/components/fastui/tabs'
import type { OriginalDoc } from '../originals'
import { originals, originalSource } from '../originals-index'
import { Link } from '../router'
import { Boundary } from './boundary'
import { Code } from './code'
import { CopyButton } from './copy'

export function OriginalPage({ doc }: { doc: OriginalDoc }) {
  const [run, setRun] = useState(0)
  const install = `pnpm dlx shadcn@latest add ${location.origin}/r/${doc.slug}-clean.json`
  const file = `components/affectui/${doc.slug}-clean.tsx`
  return (
    <article>
      <p className="text-[13px] text-[var(--fu-ink-2)]"><Link href="/originals">affectUI 原版</Link></p>
      <h1 className="mt-1 text-[28px] font-semibold leading-10">{doc.title}<span className="ml-3 text-[15px] font-normal text-[var(--fu-ink-3)]">{doc.name}</span></h1>
      <p className="mt-1 text-[15px] leading-6 text-[var(--fu-ink-2)]">{doc.summary}</p>
      <div className="mt-4 flex max-w-full items-center gap-2 rounded-lg bg-[var(--fu-fill)] py-1 pl-3 pr-1 sm:w-fit">
        <code className="overflow-x-auto whitespace-nowrap font-[family-name:var(--fu-mono)] text-[12px]">{install}</code>
        <CopyButton text={install} size="icon" variant="ghost" label="复制安装命令" />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" icon={<RotateCcw aria-hidden className="size-4" />} onClick={() => setRun(run + 1)}>重播</Button>
        <Button asChild variant="outline"><a href={`https://www.affectui.com/components/${doc.slug}`} target="_blank" rel="noreferrer">对照官网</a></Button>
      </div>
      <Tabs
        className="-mt-8"
        label="查看方式"
        items={[
          { value: 'preview', label: '预览', content: (
            <div className="flex min-h-[520px] items-center justify-center rounded-[18px] bg-[var(--fu-bg)] p-6 shadow-[inset_0_0_0_1px_var(--fu-line)]">
              <Boundary key={run}><div data-original={doc.slug} className="flex w-full justify-center">{doc.render()}</div></Boundary>
            </div>
          ) },
          { value: 'usage', label: '用法代码', content: <Code code={doc.code} file="example.tsx" className="max-h-[520px]" /> },
          { value: 'source', label: '组件源码', content: <Code code={originalSource(doc.slug)} file={file} className="h-[600px]" /> },
        ]}
      />
      <p className="mt-6 text-[13px] leading-5 text-[var(--fu-ink-2)]">
        组件文件来自 affectUI 的公开仓库，MIT 协议，内容没有改动。官网的预览区整体放大了 1.15 倍，所以那边看着会大一点。安装时会一起带上许可文件，请保留它。
      </p>
    </article>
  )
}

export function OriginalsHome() {
  return (
    <>
      <h1 className="text-[28px] font-semibold leading-10">affectUI 原版</h1>
      <p className="mt-1 max-w-[46em] text-[15px] leading-6 text-[var(--fu-ink-2)]">这 {originals.length} 个是 affectUI 的免费组件，MIT 协议，文件原样放进来。它的付费组件不允许放进组件库，所以这里没有。</p>
      <ul className="m-0 mt-6 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4 p-0">
        {originals.map((doc) => (
          <li key={doc.slug} className="relative flex flex-col overflow-hidden rounded-xl bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)] hover:[box-shadow:var(--fu-shadow-hover)]">
            <div inert className="flex h-[216px] items-center justify-center overflow-hidden bg-[var(--fu-bg)] p-4"><Boundary><div className="flex w-full justify-center">{doc.render()}</div></Boundary></div>
            <div className="px-4 py-3">
              <Link href={`/originals/${doc.slug}`} className="text-[13px] font-medium after:absolute after:inset-0">{doc.title}</Link>
              <span className="ml-2 text-[12px] text-[var(--fu-ink-3)]">{doc.name}</span>
              <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{doc.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
