import { kitCode } from '../kit'
import { exampleItems } from '../site'
import { useEnglish } from '../locale'
import { Suspense, useContext } from 'react'
import { Playing } from '../live'
import { groupedKit as kit, kitGroups, motionKit } from '../kit-groups'
import { navigate, useKitCollection } from '../router'
import { LibraryFilters } from './library-filters'
import { kitSource, kitItem, loadKit, useKit, type KitInfo } from '../kit-index'
import { kitMarkdown } from '../pages'
import { Code } from './code'
import { ForAI } from './for-ai'
import { Install } from './install'
import { LibraryCard } from './library-card'
import { PreviewStage } from './preview-stage'
import { Neighbors } from './neighbors'

const ordered = kit.map((doc) => ({ href: `/kit/${doc.slug}`, title: doc.title, name: doc.name }))
function Preview({ slug, compact }: { slug: string; compact?: boolean }) {
  const en = useEnglish()
  const doc = useKit(slug)
  const playing = useContext(Playing)
  return compact && doc.thumb ? doc.thumb(en, playing) : doc.render(en)
}
// Resolve the preview and code before exposing either screenshot or copy actions.
export function KitPage({ doc }: { doc: KitInfo }) {
  const example = useKit(doc.slug)
  const en = useEnglish()
  const code = kitCode(example, en)
  return (
    <article>
      <PreviewStage
        title={doc.title} name={doc.name} summary={doc.summary}
        ai={<ForAI path={`/kit/${doc.slug}`} markdown={() => kitMarkdown(doc, en)} />}
        file={`components/kit/${kitItem(doc.slug)}.tsx`} source={() => kitSource(doc.slug)}
        copyExample={code}
        example={<Code code={code} file="example.tsx" className="max-h-[520px]" />}
      >
        <div data-snapshot-example data-kit={doc.slug} className="flex w-full justify-center">{example.render(en)}</div>
      </PreviewStage>
      <section className="mt-12">
        <h2 className="mb-3 text-[15px] font-medium">{en ? 'Install' : '安装'}</h2>
        <Install item={exampleItems(kitItem(doc.slug), code)} />
      </section>
      <p className="mt-4 text-[12px] leading-[18px] text-[var(--fu-ink-2)]">
        {en ? 'Unmodified affectUI source. Keep the included MIT license with the component.' : '组件源自 affectUI，保留原始代码。安装时会一起带上 MIT 许可文件，请保留它。'}
      </p>
      <Neighbors items={ordered} href={`/kit/${doc.slug}`} />
    </article>
  )
}

const filters = [{ id: 'all', title: '全部', count: kit.length }, { id: 'motion', title: '动效与插画', count: motionKit.length }, ...kitGroups.map(({ title, items }) => ({ id: title, title, count: items.length }))]

export function KitHome() {
  const en = useEnglish()
  const selection = useKitCollection()
  const pick = filters.find((filter) => filter.id === selection)?.id ?? 'all'
  const visible = pick === 'motion' ? motionKit : kitGroups.find((group) => group.title === pick)?.items ?? kit
  const setPick = (id: string) => navigate(id === 'all' ? '/kit' : '/kit?collection=' + encodeURIComponent(id))
  return (
    <>
      <h1 className="gallery-title">{en ? 'UI kit' : '通用组件'}</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--fu-ink-2)]">{en ? 'Open a card to try the component and inspect its source. Components by affectUI, licensed under MIT.' : '点击卡片试用组件，查看用法和源码。组件来自 affectUI，采用 MIT 许可。'}</p>
      <LibraryFilters filters={filters} pick={pick} onChange={setPick} />
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-x-4 gap-y-5 p-0">
        {visible.map((doc, i) => (
          <KitLibraryCard key={doc.slug} doc={doc} eager={i < 6} />
        ))}
      </ul>
    </>
  )
}

export function KitLibraryCard({ doc, eager }: { doc: KitInfo; eager: boolean }) {
  const en = useEnglish()
  return (
    <LibraryCard eager={eager} href={`/kit/${doc.slug}`} title={doc.title} name={doc.name} summary={doc.summary} code={async () => kitCode(await loadKit(doc.slug), en)} width={288}>
      <div data-kit={doc.slug} className="flex w-full justify-center"><Suspense><Preview slug={doc.slug} compact /></Suspense></div>
    </LibraryCard>
  )
}
