import { Laptop, SearchX } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { EmptyState } from '@/components/fastui/empty-state'
import { attrs, defineDoc } from '../doc'

function PairDemo({ icon, title, description, actionLabel }: { icon: boolean; title: string; description: string; actionLabel: string }) {
  const [paired, setPaired] = useState(false)
  if (paired) return <div className="flex items-center gap-3 text-[13px]"><Laptop aria-hidden className="size-4" />王磊的 Mac<Button variant="secondary" size="sm" onClick={() => setPaired(false)}>移除</Button></div>
  return <EmptyState icon={icon && <Laptop />} title={title} description={description} action={actionLabel && <Button variant="outline" onClick={() => setPaired(true)}>{actionLabel}</Button>} />
}
function SearchDemo() {
  const [query, setQuery] = useState('登录页改版')
  return query
    ? <EmptyState icon={<SearchX />} title={`没找到“${query}”`} description="换个短一点的词，或者清掉搜索看全部任务。" action={<Button variant="secondary" onClick={() => setQuery('')}>清掉搜索</Button>} />
    : <p className="m-0 text-[13px]">共 12 个任务</p>
}

/** Plain JSX text, or a string expression when it holds characters JSX would read as code. */
const jsxText = (value: string) => (/^[^<>{}&]+$/.test(value) ? value : `{${JSON.stringify(value)}}`)

export default defineDoc({
  slug: 'empty-state',
  source: 'empty-state',
  summary: '没东西的时候，说清这里会出现什么、下一步做什么。',
  controls: {
    title: { type: 'text', label: '标题', default: '还没有设备' },
    description: { type: 'text', label: '说明', default: '配对一台 Mac 后，员工才能开始干活。' },
    actionLabel: { type: 'text', label: '按钮文字', default: '配对设备' },
    icon: { type: 'boolean', label: '图标', default: true },
  },
  render: (v) => <PairDemo {...v} />,
  code: ({ title, description, actionLabel, icon }) => `${icon ? "import { Laptop } from 'lucide-react'\n" : ''}${actionLabel ? "import { Button } from '@/components/fastui/button'\n" : ''}import { EmptyState } from '@/components/fastui/empty-state'

export function NoDevices(${actionLabel ? '{ onPair }: { onPair: () => void }' : ''}) {
  return (
    <EmptyState${icon ? '\n      icon={<Laptop />}' : ''}
     ${attrs({ title }) || ' title=""'}
     ${attrs({ description })}${actionLabel ? `\n      action={<Button variant="outline" onClick={onPair}>${jsxText(actionLabel)}</Button>}` : ''}
    />
  )
}`.replace(/\n {5}\n/g, '\n'),
  thumb: () => <EmptyState icon={<Laptop />} title="还没有设备" description="配对一台 Mac 后，员工才能开始干活。" action={<Button variant="outline">配对设备</Button>} className="p-0" />,
  examples: [{
    title: '搜不到结果',
    note: '搜不到和本来就没有是两回事，按钮也不一样。',
    render: () => <SearchDemo />,
    code: `import { SearchX } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { EmptyState } from '@/components/fastui/empty-state'

export function NoResults({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <EmptyState
      icon={<SearchX />}
      title={\`没找到“\${query}”\`}
      description="换个短一点的词，或者清掉搜索看全部任务。"
      action={<Button variant="secondary" onClick={onClear}>清掉搜索</Button>}
    />
  )
}`,
  }],
  api: [{ component: 'EmptyState', props: [
    { name: 'icon', type: 'ReactNode', description: '图标，自动缩放到 24。只是装饰，读屏会跳过。' },
    { name: 'title', type: 'ReactNode', description: '必填。直接说现在没有什么。' },
    { name: 'description', type: 'ReactNode', description: '这里会出现什么，怎么让它出现。' },
    { name: 'action', type: 'ReactNode', description: '一个动作，最多一个。' },
  ] }],
  whenToUse: ['列表第一次打开，还什么都没有', '搜索或筛选之后没有结果'],
  whenNot: ['还在加载，用 Skeleton', '加载失败，要说明原因并给重试'],
  forAgents: ['加载中和出错都不能显示 EmptyState', 'title 说没有什么，description 说怎么才会有', '最多一个按钮，用 outline 或 secondary', '不要写“暂无数据”'],
})
