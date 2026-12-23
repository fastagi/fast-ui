import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Skeleton, SkeletonBlock } from '@/components/fastui/skeleton'
import { attrs, defineDoc } from '../doc'

function LoadDemo(v: { avatar: boolean; lines: number; delay: number }) {
  const [loading, setLoading] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const load = (ms: number) => {
    clearTimeout(timer.current)
    setLoading(true)
    timer.current = setTimeout(() => setLoading(false), ms)
  }
  useEffect(() => { load(3000); return () => clearTimeout(timer.current) }, [])
  return (
    <div className="w-full max-w-[360px]">
      <div className="min-h-24 rounded-[10px] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] p-5">
        {loading ? <Skeleton {...v} /> : (
          <div className="flex items-center gap-3 text-[13px]">
            {v.avatar && <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-xl bg-[var(--fu-soft)] font-medium text-[var(--fu-on-soft)]">前</span>}
            <div><div className="font-medium">前端员工</div><div className="text-[13px] leading-5 text-[var(--fu-ink-2)]">正在改交班便签的刷新按钮</div></div>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" onClick={() => load(200)}>0.2 秒加载完</Button><Button variant="outline" onClick={() => load(3000)}>3 秒加载完</Button></div>
    </div>
  )
}

export default defineDoc({
  slug: 'skeleton',
  source: 'skeleton',
  summary: '内容还没到，先把位置占好。加载快的时候它不会闪出来。',
  controls: {
    avatar: { type: 'boolean', label: '头像', default: true },
    lines: { type: 'number', label: '行数', default: 2, min: 1, max: 5 },
    delay: { type: 'number', label: '等多少毫秒才出现', default: 300, min: 0, max: 1000, step: 100 },
  },
  render: (v) => <LoadDemo {...v} />,
  code: (v) => `import { Skeleton } from '@/components/fastui/skeleton'

interface Agent {
  name: string
  task: string
}

export function AgentRow({ agent }: { agent?: Agent }) {
  if (!agent) return <Skeleton${attrs(v, { avatar: false, lines: 2, delay: 300 })} />
  return (
    <div className="text-[13px]">
      <div className="font-medium">{agent.name}</div>
      <div>{agent.task}</div>
    </div>
  )
}`,
  thumb: () => <div className="w-full max-w-[260px] rounded-[10px] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] p-5"><Skeleton avatar delay={0} /></div>,
  examples: [{
    title: '照着真实内容画',
    note: '形状越像，内容出来时越不会跳。',
    render: () => (
      <Skeleton delay={0} className="max-w-[320px]">
        <SkeletonBlock className="h-32 w-full rounded-[10px]" />
        <SkeletonBlock className="mt-3 w-[70%]" />
        <div className="mt-4 flex gap-2"><SkeletonBlock className="h-7 w-24 rounded-[7px]" /><SkeletonBlock className="h-7 w-20 rounded-[7px]" /></div>
      </Skeleton>
    ),
    code: `import { Skeleton, SkeletonBlock } from '@/components/fastui/skeleton'

export function PreviewSkeleton() {
  return (
    <Skeleton className="max-w-[320px]" label="正在加载预览">
      <SkeletonBlock className="h-32 w-full rounded-[10px]" />
      <SkeletonBlock className="mt-3 w-[70%]" />
      <div className="mt-4 flex gap-2">
        <SkeletonBlock className="h-7 w-24 rounded-[7px]" />
        <SkeletonBlock className="h-7 w-20 rounded-[7px]" />
      </div>
    </Skeleton>
  )
}`,
  }],
  api: [
    { component: 'Skeleton', props: [
      { name: 'avatar', type: 'boolean', default: 'false', description: '左边加一个头像方块。' },
      { name: 'lines', type: 'number', default: '2', description: '几行文字。' },
      { name: 'delay', type: 'number', default: '300', description: '等多少毫秒才出现。这段时间位置已经留好，内容来了不会跳。' },
      { name: 'label', type: 'string', default: "'加载中'", description: '出现以后读屏会念。' },
      { name: 'children', type: 'ReactNode', description: '自己用 SkeletonBlock 拼形状，会代替 avatar 和 lines。' },
    ] },
    { component: 'SkeletonBlock', props: [{ name: 'className', type: 'string', description: '用它定宽、高和圆角。默认高 12。' }] },
  ],
  whenToUse: ['第一次加载列表、卡片或详情', '知道内容大概长什么样'],
  whenNot: ['员工在思考，用 ThinkingIndicator', '按钮提交中，用 Button 的 loading', '刷新已有内容，留着旧的就好'],
  forAgents: ['数据没到时才渲染它，到了就换成真实内容', '不要把 delay 设成 0，快的时候会闪一下', '整组内容用一个 Skeleton 包住，里面放 SkeletonBlock，不要每行一个 Skeleton', '加载失败要换成错误说明，不能一直停在骨架上'],
})
