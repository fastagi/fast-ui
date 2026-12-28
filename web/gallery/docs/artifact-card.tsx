import { publicPath } from '../mount'
import { useEffect, useState } from 'react'
import { ArtifactCard, type ArtifactKind, type ArtifactStatus } from '@/components/fastui/artifact-card'
import { attrs, defineDoc } from '../doc'

// The package demo only delivers a manifest, never executable code.
const samples = {
  web: { href: publicPath('/screens/inbox?preview=1') },
  file: { href: 'data:text/plain;charset=utf-8,' + encodeURIComponent('待处理工作台 · 验收报告\n键盘导航、列表筛选、审批、撤销、窄屏布局 · 5/5'), fileName: 'report.txt' },
  package: { href: 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ name: 'inbox-demo', version: '0.3.0', private: true }, null, 2)), fileName: 'package.json' },
}

function Demo({ status: initial, kind, name, description }: { kind: ArtifactKind; name: string; description: string; status: ArtifactStatus }) {
  const [status, setStatus] = useState(initial)
  const [progress, setProgress] = useState(20)
  useEffect(() => {
    if (status !== 'preparing') return
    const timer = setTimeout(() => progress >= 80 ? setStatus('ready') : setProgress(progress + 20), 700)
    return () => clearTimeout(timer)
  }, [status, progress])

  return (
    <div className="w-full max-w-[460px]">
      <ArtifactCard kind={kind} name={name} description={description} status={status} progress={progress}
        {...samples[kind]} onRetry={() => { setProgress(0); setStatus('preparing') }} />
      {kind !== 'web' && <p className="m-0 mt-2 text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">
        {kind === 'package' ? '示例仅下载包清单 package.json' : '示例下载验收报告 report.txt'}
      </p>}
    </div>
  )
}

export default defineDoc({
  slug: 'artifact-card',
  restartOn: ['kind', 'status'],
  source: 'artifact-card',
  summary: '做出来的东西就在这里，能直接打开或下载。',
  controls: {
    kind: { type: 'select', label: '类型', default: 'web', options: [{ value: 'web', label: '网页' }, { value: 'file', label: '文件' }, { value: 'package', label: '安装包清单' }] },
    status: { type: 'select', label: '状态', default: 'ready', options: [{ value: 'ready', label: '可以用了' }, { value: 'preparing', label: '准备中' }, { value: 'failed', label: '失败' }] },
    name: { type: 'text', label: '名称', default: '待处理工作台' },
    description: { type: 'text', label: '说明', default: 'v0.3 · 示例产物' },
  },
  render: (v) => <Demo {...v} />,
  code: ({ kind, status, name, description }) => {
    const pending = status !== 'ready'
    return `${pending ? "import { useEffect, useState } from 'react'\n" : ''}import { ArtifactCard } from '@/components/fastui/artifact-card'

export function Example() {
${pending ? `  const [status, setStatus] = useState<'failed' | 'preparing' | 'ready'>('${status}')
  const [progress, setProgress] = useState(20)

  useEffect(() => {
    if (status !== 'preparing') return
    const timer = setTimeout(() => progress >= 80 ? setStatus('ready') : setProgress(progress + 20), 700)
    return () => clearTimeout(timer)
  }, [status, progress])

` : ''}  // 换成实际的产物地址
  return (
    <ArtifactCard${attrs({ kind, name, description, ...samples[kind] }, {}, 4)}${pending ? `
      status={status}
      progress={progress}
      onRetry={() => { setProgress(0); setStatus('preparing') }}` : ''}
    />
  )
}`
  },
  examples: [
    {
      title: '一次交付的几样东西',
      render: () => (
        <div className="flex w-full flex-col gap-3">
          <ArtifactCard kind="file" name="验收报告" description="TXT，5 条证据" href="data:text/plain;charset=utf-8,%E9%AA%8C%E6%94%B6%E6%8A%A5%E5%91%8A%EF%BC%9A5%2F5%20%E9%80%9A%E8%BF%87" fileName="验收报告.txt" />
          <ArtifactCard kind="package" name="安装包" status="preparing" progress={60} statusText="正在打包，大约还要 1 分钟" />
        </div>
      ),
      code: `import { ArtifactCard } from '@/components/fastui/artifact-card'

export function Example() {
  return (
    <div className="flex w-full flex-col gap-3">
      <ArtifactCard
        kind="file"
        name="验收报告"
        description="TXT，5 条证据"
        href="data:text/plain;charset=utf-8,%E9%AA%8C%E6%94%B6%E6%8A%A5%E5%91%8A%EF%BC%9A5%2F5%20%E9%80%9A%E8%BF%87"
        fileName="验收报告.txt"
      />
      <ArtifactCard
        kind="package"
        name="安装包"
        status="preparing"
        progress={60}
        statusText="正在打包，大约还要 1 分钟"
      />
    </div>
  )
}`,
    },
  ],
  api: [{ component: 'ArtifactCard', props: [
    { name: 'kind', type: "'web' | 'file' | 'package'", description: '网页是“打开”，文件和安装包是“下载”。' },
    { name: 'name', type: 'string', description: '产物的名字。太长会截断，鼠标停上去能看全。' },
    { name: 'description', type: 'string', description: '格式、大小或版本。可以用的时候才显示。' },
    { name: 'status', type: "'ready' | 'preparing' | 'failed'", default: "'ready'", description: '可以用、准备中、失败。' },
    { name: 'progress', type: 'number', description: '准备中的进度，0 到 100。不知道就别传。' },
    { name: 'statusText', type: 'string', description: '准备中或失败时，替换自带的那句话。' },
    { name: 'href', type: 'string', description: '产物地址。网页在新标签页打开，其余直接下载。' },
    { name: 'fileName', type: 'string', description: '下载后的文件名。地址在别的域名时，浏览器会忽略它。' },
    { name: 'onAction', type: '() => void', description: '点打开或下载时调用。没有现成地址时单独用它。' },
    { name: 'onRetry', type: '() => void', description: '失败后点重试。不传就没有这个按钮。' },
  ] }],
  whenToUse: ['任务产出了能用的东西，比如网页、报告、安装包', '产物还在生成，要让人知道等多久'],
  whenNot: ['要在页面里直接看截图或日志，用 EvidenceViewer', '普通附件列表，用简单的链接就够了'],
  forAgents: [
    '有地址就传 href，不要用 onAction 里的 window.open 代替',
    'href 和 onAction 都没有时不会显示按钮，所以 ready 至少要给一个',
    '生成中用 preparing，没有真实进度就不传 progress，不要编数字',
    'failed 要传 onRetry，并用 statusText 写清原因',
    '下载地址在别的域名时，要让服务器返回 Content-Disposition，否则浏览器可能直接打开文件',
  ],
})
