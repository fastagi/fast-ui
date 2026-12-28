import { useEffect, useRef, useState } from 'react'
import { RepoPicker, type RepoOption } from '@/components/fastui/repo-picker'
import { attrs, defineDoc } from '../doc'

const repos: RepoOption[] = [
  { id: 'notes', name: 'shift-notes', access: 'write', branch: 'main', synced: '2 分钟前同步' },
  { id: 'billing', name: 'billing-api', access: 'write', branch: 'main', synced: '1 小时前同步' },
  { id: 'assets', name: 'design-assets', access: 'none' },
]
const many: RepoOption[] = [
  ...repos,
  ...['shift-notes-docs', 'shift-notes-mobile', 'billing-jobs', 'login-service', 'mail-worker', 'report-export', 'search-index', 'web-console', 'web-home'].map((name): RepoOption => ({ id: name, name, access: 'write', branch: 'main', synced: '昨天同步' })),
]

function RepoDemo({ list = repos, canRequest = true, error: initialError = '', ...props }: { list?: RepoOption[]; canRequest?: boolean; error?: string; label?: string; loading?: boolean; disabled?: boolean }) {
  const [items, setItems] = useState(list)
  const [repoId, setRepoId] = useState<string | null>('notes')
  const [error, setError] = useState(initialError)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const setAccess = (id: string, access: RepoOption['access']) => setItems((all) => all.map((repo) => (repo.id === id ? { ...repo, access } : repo)))
  return (
    <RepoPicker
      {...props}
      className="max-w-[380px]"
      repos={items}
      value={repoId}
      onValueChange={setRepoId}
      error={error}
      onRetry={() => setError('')}
      onRequestAccess={canRequest ? (id) => {
        setAccess(id, 'requesting')
        timers.current.push(setTimeout(() => setAccess(id, 'requested'), 900))
      } : undefined}
    />
  )
}

export default defineDoc({
  slug: 'repo-picker',
  source: 'repo-picker',
  summary: '选在哪个仓库里改。没权限的也列出来，当场就能申请。',
  restartOn: ['error'],
  controls: {
    label: { type: 'text', label: '标题', default: '在哪个仓库里改' },
    canRequest: { type: 'boolean', label: '可以申请权限', default: true },
    loading: { type: 'boolean', label: '加载中', default: false },
    disabled: { type: 'boolean', label: '不可用', default: false },
    error: { type: 'text', label: '错误提示', default: '' },
  },
  render: (v) => <RepoDemo {...v} />,
  code: ({ canRequest, error, ...v }) => `import { useState } from 'react'
import { RepoPicker, type RepoOption } from '@/components/fastui/repo-picker'

const initialRepos: RepoOption[] = [
  { id: 'notes', name: 'shift-notes', access: 'write', branch: 'main', synced: '2 分钟前同步' },
  { id: 'billing', name: 'billing-api', access: 'write', branch: 'main', synced: '1 小时前同步' },
  { id: 'assets', name: 'design-assets', access: 'none' },
]
${canRequest ? `
async function sendAccessRequest(repoId: string) {
  // 换成你的接口，通知仓库管理员。
  console.log('申请权限', repoId)
}
` : ''}
export function Example() {
  const [repos${canRequest ? ', setRepos' : ''}] = useState(initialRepos)
  const [repoId, setRepoId] = useState<string | null>('notes')
  const [error, setError] = useState(${JSON.stringify(error)})
${canRequest ? `
  function setAccess(id: string, access: RepoOption['access']) {
    setRepos((all) => all.map((repo) => (repo.id === id ? { ...repo, access } : repo)))
  }

  async function requestAccess(id: string) {
    setError('')
    setAccess(id, 'requesting')
    try {
      await sendAccessRequest(id)
      setAccess(id, 'requested')
    } catch {
      setAccess(id, 'none')
      setError('申请没有发出去，请再试一次。')
    }
  }
` : ''}
  return (
    <RepoPicker${attrs(v, { label: '在哪个仓库里改', loading: false, disabled: false }, 4).trimEnd()}
      repos={repos}
      value={repoId}
      onValueChange={setRepoId}
      error={error}
      onRetry={() => setError('')}${canRequest ? '\n      onRequestAccess={requestAccess}' : ''}
    />
  )
}`,
  examples: [
    {
      title: '仓库很多',
      note: '超过 8 个会自动出现搜索框，列表在自己的区域里滚动。',
      render: () => <RepoDemo list={many} />,
      code: `import { useState } from 'react'
import { RepoPicker, type RepoOption } from '@/components/fastui/repo-picker'

const initial: RepoOption[] = ${JSON.stringify(many, null, 2)}

export function Example() {
  const [repos, setRepos] = useState(initial)
  const [repoId, setRepoId] = useState<string | null>('notes')
  function setAccess(id: string, access: RepoOption['access']) {
    setRepos((items) => items.map((repo) => repo.id === id ? { ...repo, access } : repo))
  }
  return (
    <RepoPicker
      repos={repos}
      value={repoId}
      onValueChange={setRepoId}
      onRequestAccess={(id) => {
        setAccess(id, 'requesting')
        setTimeout(() => setAccess(id, 'requested'), 900)
      }}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'RepoPicker', props: [
      { name: 'repos', type: 'RepoOption[]', description: '全部仓库，没权限的也要传。没权限的会排到后面。' },
      { name: 'value', type: 'string | null', description: '选中的仓库 id。没选就传 null。' },
      { name: 'onValueChange', type: '(id: string) => void', description: '换仓库时触发。' },
      { name: 'onRequestAccess', type: '(id: string) => void', description: '点“申请权限”时触发。不传就不显示按钮。' },
      { name: 'label', type: 'string', default: "'在哪个仓库里改'", description: '这组选项的标题。' },
      { name: 'loading', type: 'boolean', default: 'false', description: '正在读取仓库。' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '整组都不能选，也不能申请。' },
      { name: 'error', type: 'string', description: '读取或申请失败的原因。' },
      { name: 'onRetry', type: '() => void', description: '在错误旁边显示重试按钮。' },
      { name: 'emptyText', type: 'string', default: "'还没有连接仓库。'", description: '没有仓库时显示的话。' },
    ] },
    { component: 'RepoOption', props: [
      { name: 'id', type: 'string', description: '仓库的固定编号。' },
      { name: 'name', type: 'string', description: '仓库名。' },
      { name: 'access', type: "'write' | 'none' | 'requesting' | 'requested'", description: '只有 write 能选。后两个表示正在申请、已经申请。' },
      { name: 'branch', type: 'string', description: '从哪个分支开始改。' },
      { name: 'synced', type: 'string', description: '已经写好的同步时间，比如“2 分钟前同步”。' },
    ] },
  ],
  whenToUse: ['派任务前选代码仓库', '有些仓库没权限，想让人知道怎么开通'],
  whenNot: ['一次要改多个仓库，这里只能选一个', '只有一个仓库时直接写出名字，不用让人选'],
  keyboard: [{ keys: 'Tab', action: '在搜索、仓库和申请按钮之间移动' }, { keys: '↑ ↓', action: '换一个有权限的仓库' }],
  forAgents: [
    '没权限的仓库不要过滤掉，传 access: \'none\'',
    '只读权限也算 none，因为员工要写代码',
    '申请发出后把 access 改成 requested，开通后再改成 write。组件自己不记状态',
    'synced 传可以直接读的文字，不要传时间戳',
  ],
})
