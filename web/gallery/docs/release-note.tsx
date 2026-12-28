import { useState } from 'react'
import { ReleaseNote, type ReleaseNoteStatus } from '@/components/fastui/release-note'
import { attrs, defineDoc } from '../doc'

const draft = ['刷新页面后，已完成的事项不会再变回未完成。', '已知问题：窄屏下按钮会换行，下个版本处理。']
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function Demo({ version, status: initial, meta, fails = false }: { version: string; status: ReleaseNoteStatus; meta?: string; fails?: boolean }) {
  const [items, setItems] = useState(draft)
  const [status, setStatus] = useState(initial)
  const [willFail, setWillFail] = useState(fails)
  return (
    <ReleaseNote
      className="max-w-[680px]"
      version={version}
      status={status}
      meta={meta}
      items={items}
      onSave={async (next) => {
        await wait(700)
        if (willFail) {
          setWillFail(false)
          throw new Error('offline')
        }
        setItems(next)
      }}
      onPublish={async () => {
        await wait(1000)
        setStatus('published')
      }}
    />
  )
}

export default defineDoc({
  slug: 'release-note',
  restartOn: ['status'],
  source: 'release-note',
  summary: '员工起草，你改完再发。写使用者能感受到的变化。',
  controls: {
    version: { type: 'text', label: '版本号', default: 'v0.3' },
    status: { type: 'select', label: '状态', default: 'draft', options: [{ value: 'draft', label: '草稿' }, { value: 'published', label: '已发布' }] },
    meta: { type: 'text', label: '补充信息', default: '' },
  },
  render: (v) => <Demo {...v} />,
  code: ({ version, status, meta }) => `import { useState } from 'react'
import { ReleaseNote, type ReleaseNoteStatus } from '@/components/fastui/release-note'

const draft = [
${draft.map((item) => `  '${item}',`).join('\n')}
]

async function saveDraft(items: string[]) {
  // 换成你的保存接口，失败时抛出错误，编辑框会保留内容
  console.log('保存', items)
}

async function publishNote() {
  // 换成你的发布接口
  console.log('发布')
}

export function Example() {
  const [items, setItems] = useState(draft)
  const [status, setStatus] = useState<ReleaseNoteStatus>('${status}')

  return (
    <ReleaseNote
      ${attrs({ version }).trim()}
      status={status}${meta ? `\n      ${attrs({ meta }).trim()}` : ''}
      items={items}
      onSave={async (next) => {
        await saveDraft(next)
        setItems(next)
      }}
      onPublish={async () => {
        await publishNote()
        setStatus('published')
      }}
    />
  )
}`,
  thumb: () => <ReleaseNote className="px-4 py-3.5" version="v0.3" status="draft" items={['刷新页面后，已完成的事项还在。']} onPublish={() => {}} />,
  examples: [
    {
      title: '没保存上',
      note: '改几个字再保存。第一次会失败，写的内容还在，再点一次就能保存。',
      render: () => <Demo version="v0.3" status="draft" fails />,
      code: `import { useState } from 'react'
import { ReleaseNote } from '@/components/fastui/release-note'

export function Example() {
  const [items, setItems] = useState(${JSON.stringify(draft)})
  const [fail, setFail] = useState(true)
  const [published, setPublished] = useState(false)
  return (
    <ReleaseNote
      version="v0.3"
      status={published ? 'published' : 'draft'}
      items={items}
      onSave={async (next) => {
        await new Promise((resolve) => setTimeout(resolve, 700))
        if (fail) {
          setFail(false)
          throw new Error('offline')
        }
        setItems(next)
      }}
      onPublish={async () => { setPublished(true) }}
    />
  )
}`,
    },
    {
      title: '已经发布',
      render: () => <ReleaseNote version="v0.2" status="published" meta="9 月 4 日" items={['可以把交接事项标记为完成。', '完成的事项会排到最后。']} />,
      code: `import { ReleaseNote } from '@/components/fastui/release-note'

export function Example() {
  return (
    <ReleaseNote
      version="v0.2"
      status="published"
      meta="9 月 4 日"
      items={['可以把交接事项标记为完成。', '完成的事项会排到最后。']}
    />
  )
}`,
    },
  ],
  api: [{ component: 'ReleaseNote', props: [
    { name: 'version', type: 'string', description: '版本号，当标题用。' },
    { name: 'status', type: "'draft' | 'published'", description: '草稿可以改、可以发。发布后只能看。' },
    { name: 'items', type: 'string[]', description: '一条变化一项，纯文字。' },
    { name: 'meta', type: 'string', description: '标签旁边的短信息，比如发布时间。' },
    { name: 'onSave', type: '(items: string[]) => void | Promise<void>', description: '返回 Promise 会显示保存中。失败时编辑框不关，内容还在。不传就没有“修改”。' },
    { name: 'onPublish', type: '() => void | Promise<void>', description: '返回 Promise 会显示发布中。成功后由你把 status 改成 published。不传就没有“发布”。' },
    { name: 'onDirtyChange', type: '(dirty: boolean) => void', description: '有没有未保存的修改。站内跳转前可以用它拦一下，关标签页已经自动提醒。' },
  ] }],
  whenToUse: ['新版本要告诉使用者改了什么', '员工先写草稿，人看过再发出去'],
  whenNot: ['要写长文章或带图的公告，用你的内容编辑器', '要看全部历史版本，用 VersionHistory'],
  keyboard: [
    { keys: 'Ctrl / ⌘ + Enter', action: '保存' },
    { keys: 'Esc', action: '取消。有没保存的修改会先问一句' },
  ],
  forAgents: [
    'items 写使用者能感受到的变化，不写文件名、函数名和提交信息',
    '已知问题也写成一条，不要藏起来',
    'onSave 失败要让 Promise 拒绝，不要自己吞掉错误，否则编辑框会关掉，内容就丢了',
    'onSave 成功前先更新 items，否则保存后会看到旧内容',
    '不要替人自动调用发布，等人点“发布”',
  ],
})
