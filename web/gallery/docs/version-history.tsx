import { useEffect, useState } from 'react'
import { VersionHistory, type Version, type VersionRollback } from '@/components/fastui/version-history'
import { attrs, defineDoc } from '../doc'

const versions: Version[] = [
  { id: 'v3', name: 'v0.3', summary: '刷新后保留状态', time: '今天' },
  { id: 'v2', name: 'v0.2', summary: '标记完成', time: '昨天' },
  { id: 'v1', name: 'v0.1', summary: '新增交接事项', time: '9 月 2 日' },
  { id: 'v0', name: 'v0.0.2', summary: '登录后看到自己的班次', time: '8 月 28 日' },
  { id: 'v00', name: 'v0.0.1', summary: '第一个能打开的页面', time: '8 月 25 日' },
]

function Demo({ currentId, fails = false, ...props }: { currentId: string; confirmNote?: string; visible?: number; fails?: boolean }) {
  const [current, setCurrent] = useState(currentId)
  const [rollback, setRollback] = useState<VersionRollback>()
  const [willFail, setWillFail] = useState(fails)

  useEffect(() => {
    if (rollback?.status !== 'running') return
    const timer = setTimeout(() => {
      if (willFail) {
        setWillFail(false)
        setRollback({ ...rollback, status: 'failed' })
        return
      }
      setCurrent(rollback.versionId)
      setRollback({ ...rollback, status: 'done' })
    }, 1800)
    return () => clearTimeout(timer)
  }, [rollback, willFail])

  return <VersionHistory {...props} className="max-w-[520px]" versions={versions} currentId={current} rollback={rollback} onRollback={(versionId) => setRollback({ versionId, status: 'running' })} />
}

const example = (currentId: string, extra: string) => `import { useState } from 'react'
import { VersionHistory, type Version, type VersionRollback } from '@/components/fastui/version-history'

const versions: Version[] = [
${versions.map((v) => `  { id: '${v.id}', name: '${v.name}', summary: '${v.summary}', time: '${v.time}' },`).join('\n')}
]

async function deployVersion(versionId: string) {
  // 换成你的部署接口，失败时抛出错误
  console.log('部署', versionId)
  await new Promise((resolve) => setTimeout(resolve, 1800))
}

export function Example() {
  const [currentId, setCurrentId] = useState('${currentId}')
  const [rollback, setRollback] = useState<VersionRollback>()

  async function startRollback(versionId: string) {
    setRollback({ versionId, status: 'running' })
    try {
      await deployVersion(versionId)
      setCurrentId(versionId)
      setRollback({ versionId, status: 'done' })
    } catch {
      setRollback({ versionId, status: 'failed' })
    }
  }

  return (
    <VersionHistory
      versions={versions}
      currentId={currentId}
      rollback={rollback}
      onRollback={startRollback}${extra}
    />
  )
}`

export default defineDoc({
  slug: 'version-history',
  source: 'version-history',
  summary: '每个版本对应一次交付，出了问题能退回去。',
  controls: {
    currentId: { type: 'select', label: '当前版本', default: 'v3', options: [{ value: 'v3', label: 'v0.3' }, { value: 'v2', label: 'v0.2' }, { value: 'v1', label: 'v0.1' }] },
    visible: { type: 'number', label: '先显示几个', default: 3, min: 1, max: 5 },
    confirmNote: { type: 'text', label: '确认时的说明', default: '' },
  },
  render: ({ confirmNote, ...v }) => <Demo {...v} confirmNote={confirmNote || undefined} />,
  code: ({ currentId, visible, confirmNote }) => example(currentId, [attrs({ visible }), attrs({ confirmNote })].map((a) => a.trim()).filter(Boolean).map((a) => `\n      ${a}`).join('')),
  examples: [
    {
      title: '退回失败',
      note: '第一次会失败，线上版本不变，点重试就能成功。',
      render: () => <Demo currentId="v3" visible={3} fails />,
      code: `import { useState } from 'react'
import { VersionHistory, type VersionRollback } from '@/components/fastui/version-history'

const versions = ${JSON.stringify(versions, null, 2)}

export function Example() {
  const [current, setCurrent] = useState('v3')
  const [rollback, setRollback] = useState<VersionRollback>()
  const [fail, setFail] = useState(true)
  async function startRollback(versionId: string) {
    setRollback({ versionId, status: 'running' })
    await new Promise((resolve) => setTimeout(resolve, 1800))
    if (fail) {
      setFail(false)
      setRollback({ versionId, status: 'failed' })
    } else {
      setCurrent(versionId)
      setRollback({ versionId, status: 'done' })
    }
  }
  return <VersionHistory versions={versions} currentId={current} visible={3} rollback={rollback} onRollback={startRollback} />
}`,
    },
    {
      title: '只看不退',
      note: '没有权限退回的人，不传 onRollback 就行。',
      render: () => <VersionHistory versions={versions.slice(0, 3)} currentId="v3" />,
      code: `import { VersionHistory } from '@/components/fastui/version-history'

const versions = ${JSON.stringify(versions.slice(0, 3), null, 2)}

export function Example() {
  return <VersionHistory versions={versions} currentId="v3" />
}`,
    },
  ],
  api: [
    { component: 'VersionHistory', props: [
      { name: 'versions', type: 'Version[]', description: '版本列表，新的在前。' },
      { name: 'currentId', type: 'string', description: '现在线上用的是哪个版本。' },
      { name: 'rollback', type: 'VersionRollback', description: '正在显示的退回进度，由你保存，刷新页面也不会丢。' },
      { name: 'onRollback', type: '(versionId: string) => void', description: '人确认之后才会调用，失败后点重试也会调用。不传就只能看。' },
      { name: 'confirmNote', type: 'ReactNode', description: '确认时说清会发生什么。有自带的默认说明。' },
      { name: 'visible', type: 'number', default: '5', description: '先显示几个，更早的收起来。当前版本始终会显示。' },
      { name: 'emptyText', type: 'string', default: "'还没有版本'", description: '没有版本时的文字。' },
    ] },
    { component: 'Version', props: [
      { name: 'id', type: 'string', description: '唯一标识。' },
      { name: 'name', type: 'string', description: '版本号，比如 v0.3。' },
      { name: 'summary', type: 'string', description: '这个版本让人得到了什么。' },
      { name: 'time', type: 'string', description: '已经写好的时间，比如“今天”。' },
      { name: 'href', type: 'string', description: '这个版本对应的交付页。' },
    ] },
    { component: 'VersionRollback', props: [
      { name: 'versionId', type: 'string', description: '要退回到哪个版本。' },
      { name: 'status', type: "'running' | 'done' | 'failed'", description: '进行中、完成、失败。' },
      { name: 'message', type: 'string', description: '替换自带的进度文字，失败时可以写原因。' },
    ] },
  ],
  whenToUse: ['产品发过几个版本，要能查、能退', '刚发的版本出了问题，要马上换回上一个'],
  whenNot: ['看代码的每次提交，用你们的代码平台', '只写这一版改了什么，用 ReleaseNote'],
  keyboard: [{ keys: 'Enter', action: '打开确认，焦点先落在“取消”上' }, { keys: 'Esc', action: '收起确认，回到刚才的“退回”按钮' }],
  forAgents: [
    '不要再套一层确认弹窗，组件自己会问一次',
    'onRollback 里先把 rollback 设为 running，成功后先改 currentId，再设为 done',
    '失败时设为 failed，不要改 currentId',
    'summary 写使用者得到的变化，不要写提交信息',
    '时间在外面格式化好再传进来',
  ],
})
