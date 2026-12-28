import { EvidenceViewer, type Evidence } from '@/components/fastui/evidence-viewer'
import { attrs, defineDoc } from '../doc'

const screenshot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" font-family="sans-serif" font-size="20"><rect width="640" height="300" fill="white"/><text x="32" y="52" font-size="24" font-weight="600">交班便签</text><rect x="32" y="84" width="22" height="22" rx="6" fill="dimgray"/><text x="72" y="102">检查 3 号机</text><rect x="32" y="144" width="22" height="22" rx="6" fill="dimgray"/><text x="72" y="162">回复客户邮件</text><rect x="33" y="205" width="20" height="20" rx="6" fill="none" stroke="gray" stroke-width="2"/><text x="72" y="222">补一份耗材</text></svg>')}`

const itemsFor = (passed: boolean): Evidence[] => [
  {
    id: 'test',
    kind: 'test',
    title: 'reload.spec.ts',
    meta: '端到端测试，1.2s',
    status: passed ? 'passed' : 'failed',
    cases: [
      { name: '勾选后刷新，状态还在', status: passed ? 'passed' : 'failed', duration: '0.7s' },
      { name: '新增后刷新，内容还在', status: 'passed', duration: '0.5s' },
    ],
    output: passed ? '2 passed (1.2s)' : "Expected: '已完成'\nReceived: '未完成'\n  at reload.spec.ts:18\n\n1 failed, 1 passed (1.2s)",
  },
  { id: 'shot', kind: 'screenshot', title: '刷新后截图', meta: '1280 × 800', src: screenshot, alt: '刷新后，前两条仍然是已完成' },
  { id: 'log', kind: 'log', title: '构建日志', meta: '没有警告', text: '$ pnpm build\n✓ 42 modules transformed\ndist/index.js  18.4 kB\n✓ built in 1.1s' },
]

export default defineDoc({
  slug: 'evidence-viewer',
  restartOn: ['open'],
  source: 'evidence-viewer',
  summary: '测试、截图、日志都在原地点开，不用跳去别的地方找。',
  controls: {
    open: { type: 'select', label: '先打开哪个', default: 'test', options: [{ value: 'test', label: '测试' }, { value: 'shot', label: '截图' }, { value: 'log', label: '日志' }, { value: 'none', label: '都不打开' }] },
    passed: { type: 'boolean', label: '测试通过', default: true },
    flush: { type: 'boolean', label: '去掉外框', default: false },
  },
  render: ({ open, passed, flush }) => <EvidenceViewer className="max-w-[520px]" items={itemsFor(passed)} defaultOpenId={open === 'none' ? undefined : open} flush={flush} />,
  code: ({ open, passed, flush }) => `import { EvidenceViewer, type Evidence } from '@/components/fastui/evidence-viewer'

const evidence: Evidence[] = ${JSON.stringify(itemsFor(passed), null, 2)}

export function Example() {
  return <EvidenceViewer items={evidence}${attrs({ defaultOpenId: open === 'none' ? undefined : open, flush }, { flush: false }, 2)} />
}`,
  thumb: () => <EvidenceViewer items={itemsFor(true)} />,
  examples: [
    {
      title: '还没有证据',
      note: '空着也要说清楚，别让人以为已经验过了。',
      render: () => <EvidenceViewer items={[]} />,
      code: `import { EvidenceViewer } from '@/components/fastui/evidence-viewer'

export function Example() {
  return (
    <EvidenceViewer items={[]} />
  )
}`,
    },
  ],
  api: [
    { component: 'EvidenceViewer', props: [
      { name: 'items', type: 'Evidence[]', description: '证据列表，kind 决定怎么显示。' },
      { name: 'defaultOpenId', type: 'string', description: '一开始打开哪一条。同一时间只开一条。' },
      { name: 'flush', type: 'boolean', default: 'false', description: '放在卡片或列表行里时去掉自己的外框。' },
    ] },
    { component: 'Evidence', props: [
      { name: 'id', type: 'string', description: '唯一标识。' },
      { name: 'title', type: 'string', description: '文件名或这份证据的名字。' },
      { name: 'meta', type: 'string', description: '第二行小字，比如类型、耗时、尺寸。' },
      { name: 'kind', type: "'test' | 'screenshot' | 'log'", description: '证据种类。' },
      { name: 'status', type: "'passed' | 'failed'", description: '只有 test 用，必填。' },
      { name: 'cases', type: 'TestCase[]', description: '只有 test 用。每个用例有 name、status 和可选的 duration。' },
      { name: 'output', type: 'string', description: '只有 test 用，终端输出原文。' },
      { name: 'src', type: 'string', description: '只有 screenshot 用，图片地址。' },
      { name: 'alt', type: 'string', description: '只有 screenshot 用，说清图里证明了什么。' },
      { name: 'text', type: 'string', description: '只有 log 用。超过 500 行先显示最后 500 行。' },
    ] },
  ],
  whenToUse: ['有人问“凭什么说它过了”', '放进 CheckList 的 detail，逐条展开看'],
  whenNot: ['任务还在跑，要看实时输出，用 LogStream', '对比两张图，用 PreviewCompare'],
  keyboard: [{ keys: 'Enter / 空格', action: '打开或收起一条' }, { keys: 'Tab', action: '进入日志后可以用方向键滚动' }],
  forAgents: [
    '只放真实跑出来的结果，没有就传空数组，不要写占位内容',
    '日志传原文，不要先总结，总结写在 meta',
    'alt 写图里能看到的结论，不要只写“截图”',
    '测试没过也要放进来，status 传 failed 并带上 output',
  ],
})
