import { useState } from 'react'
import { PullRequestCard, type PullRequestStatus, type PullRequestStop, type PullRequestStopId } from '@/components/fastui/pull-request-card'
import { attrs, defineDoc } from '../doc'

type Stops = Record<PullRequestStopId, PullRequestStop>

const sample: Record<PullRequestStatus, Stops> = {
  open: {
    requirement: { state: 'done', detail: '刷新后丢状态' },
    run: { state: 'done', detail: '6 分 12 秒' },
    review: { state: 'done', detail: '5/5 有证据' },
    merge: { state: 'waiting', detail: '等王磊确认' },
  },
  merged: {
    requirement: { state: 'done', detail: '刷新后丢状态' },
    run: { state: 'done', detail: '6 分 12 秒' },
    review: { state: 'done', detail: '5/5 有证据' },
    merge: { state: 'done', detail: '今天 10:48' },
  },
  closed: {
    requirement: { state: 'done', detail: '刷新后丢状态' },
    run: { state: 'done', detail: '6 分 12 秒' },
    review: { state: 'failed', detail: '3/5 有证据' },
    merge: { state: 'skipped', detail: '换了做法，没有合并' },
  },
}

const opened: Record<PullRequestStopId, string> = {
  requirement: '需求：刷新页面后，已完成的事项还是已完成。',
  run: '执行：前端员工用了 6 分 12 秒，改了 3 个文件。',
  review: '验收：测试员工检查了 5 条，每条的结果都能点开看。',
  merge: '合并：这次改动和主分支的关系，都记在这里。',
}

function Demo({ stops, ...props }: { title: string; status: PullRequestStatus; number: number; additions: number; deletions: number; stops: Stops }) {
  const [stop, setStop] = useState<PullRequestStopId>()
  return (
    <div className="w-full max-w-[680px]">
      <PullRequestCard {...props} stops={stops} onOpenStop={setStop} />
      <p role="status" className="m-0 mt-3 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{stop ? <span key={stop} className="fu-in block">{opened[stop]}</span> : '点任意一站，看它对应的内容。'}</p>
    </div>
  )
}

const stopLines = (stops: Stops) => Object.entries(stops).map(([id, s]) => `  ${id}: { state: '${s.state}', detail: '${s.detail}' },`).join('\n')

export default defineDoc({
  slug: 'pull-request-card',
  source: 'pull-request-card',
  summary: '一条线从需求走到合并，每一站都能点回去看。',
  controls: {
    title: { type: 'text', label: '标题', default: '刷新后，完成状态还在' },
    status: { type: 'select', label: '状态', default: 'merged', options: [{ value: 'open', label: '待合并' }, { value: 'merged', label: '已合并' }, { value: 'closed', label: '已关闭' }] },
    number: { type: 'number', label: '编号', default: 12, min: 1, max: 9999 },
    additions: { type: 'number', label: '新增行数', default: 24, min: 0, max: 5000 },
    deletions: { type: 'number', label: '删除行数', default: 6, min: 0, max: 5000 },
  },
  render: (v) => <Demo {...v} stops={sample[v.status]} />,
  code: ({ title, status, number, additions, deletions }) => `import { PullRequestCard, type PullRequestStop, type PullRequestStopId } from '@/components/fastui/pull-request-card'

const stops: Record<PullRequestStopId, PullRequestStop> = {
${stopLines(sample[status])}
}

function openStop(id: PullRequestStopId) {
  // 换成你的跳转，比如打开需求页或验收报告
  console.log('打开', id)
}

export function Example() {
  return (
    <PullRequestCard
${Object.entries({ title, status, number, additions, deletions }).map(([key, value]) => `      ${attrs({ [key]: value }).trim()}`).join('\n')}
      stops={stops}
      onOpenStop={openStop}
    />
  )
}`,
  thumb: () => (
    <PullRequestCard
      className="p-4 sm:p-4"
      title="完成状态还在"
      status="merged"
      number={12}
      stops={{ requirement: { state: 'done', detail: '#8' }, run: { state: 'done', detail: '6 分钟' }, review: { state: 'done', detail: '5/5' }, merge: { state: 'done', detail: '今天' } }}
    />
  ),
  examples: [
    {
      title: '每一站都是链接',
      note: '有固定地址时给 href，这样能在新标签页打开，也能复制链接。',
      render: () => (
        <PullRequestCard
          title="新增交接事项"
          status="open"
          number={13}
          stops={{
            requirement: { state: 'done', detail: '交接时能加事项', href: '#requirement' },
            run: { state: 'done', detail: '11 分钟', href: '#run' },
            review: { state: 'active', detail: '已查 2/4', href: '#review' },
            merge: { state: 'pending', detail: '验收后开始' },
          }}
        />
      ),
      code: `import { PullRequestCard } from '@/components/fastui/pull-request-card'

export function Example() {
  return (
    <PullRequestCard
      title="新增交接事项"
      status="open"
      number={13}
      stops={{
        requirement: { state: 'done', detail: '交接时能加事项', href: '#requirement' },
        run: { state: 'done', detail: '11 分钟', href: '#run' },
        review: { state: 'active', detail: '已查 2/4', href: '#review' },
        merge: { state: 'pending', detail: '验收后开始' },
      }}
    />
  )
}`,
    },
  ],
  api: [
    { component: 'PullRequestCard', props: [
      { name: 'title', type: 'string', description: '这次交付让使用者得到了什么。' },
      { name: 'status', type: "'open' | 'merged' | 'closed'", description: '待合并、已合并、没合并就关闭。' },
      { name: 'number', type: 'number', description: '合并请求的编号，显示为 #12。' },
      { name: 'additions', type: 'number', description: '新增行数。不传就不显示。' },
      { name: 'deletions', type: 'number', description: '删除行数。不传就不显示。' },
      { name: 'stops', type: 'Record<PullRequestStopId, PullRequestStop>', description: 'requirement、run、review、merge 四站，一站都不能少。' },
      { name: 'onOpenStop', type: '(id, event) => void', description: '点开某一站时调用。用了 href 又想自己跳转，就调用 event.preventDefault()。' },
      { name: 'stopLabels', type: 'Partial<Record<PullRequestStopId, string>>', description: '替换四站的名字。' },
      { name: 'statusLabel', type: 'string', description: '替换状态标签上的字。' },
      { name: 'children', type: 'ReactNode', description: '放在这条线下面的内容。' },
    ] },
    { component: 'PullRequestStop', props: [
      { name: 'state', type: "'pending' | 'active' | 'waiting' | 'done' | 'failed' | 'skipped'", description: '未开始、进行中、等人处理、已完成、未通过、不再进行。' },
      { name: 'detail', type: 'ReactNode', description: '名字下面的一句短话，比如用时或证据数。' },
      { name: 'href', type: 'string', description: '给了就是链接。' },
    ] },
  ],
  whenToUse: ['任务做完后，让人从结果一路查回当初的需求', '在需求页或任务页里，汇总这次交付走到了哪一步'],
  whenNot: ['只想说明能不能合并，用 MergeStatus', '要展示执行中的每个步骤，用 RunTimeline'],
  keyboard: [{ keys: 'Tab', action: '依次走到每一站' }, { keys: 'Enter', action: '打开这一站' }],
  forAgents: [
    'status 为 merged 时，stops.merge.state 必须是 done；为 closed 时用 skipped',
    'waiting 只表示要人来处理。机器在跑用 active，还没轮到用 pending',
    '四站都要传。没有内容的站用 pending，不要删掉',
    '每一站都要能打开：给 href，或者传 onOpenStop。两个都没有时，那一站只是文字',
    'title 写使用者得到的结果，不要写提交信息',
  ],
})
