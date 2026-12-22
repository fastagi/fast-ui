import { useEffect, useState } from 'react'
import { LogStream, type LogLine } from '@/components/fastui/log-stream'
import { attrs, defineDoc } from '../doc'

const script: Omit<LogLine, 'id'>[] = [
  { text: 'pnpm test notes', level: 'command' },
  { text: '新增一条', level: 'success' },
  { text: '空内容不能提交', level: 'success' },
  { text: '刷新后保留：应有 2，实际 0', level: 'error' },
  { text: '    位置 src/store/notes.spec.ts:31' },
  { text: '改 src/store/notes.ts，启动时先读取一次' },
  { text: 'pnpm test notes', level: 'command' },
  { text: '存储里有 1 条旧数据，已跳过', level: 'warning' },
  { text: '4 条通过，3.8s', level: 'success' },
]
const take = (from: number, count: number): LogLine[] => Array.from({ length: count }, (_, i) => ({ id: from + i, ...script[(from + i) % script.length] }))

function StreamingDemo({ height, live, intervalMs }: { height: number; live: boolean; intervalMs: number }) {
  const [lines, setLines] = useState(() => take(0, live ? 6 : 27))
  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setLines((old) => [...old, ...take(old.at(-1)!.id as number + 1, 1)].slice(-500)), intervalMs)
    return () => clearInterval(timer)
  }, [live, intervalMs])
  return <LogStream className="max-w-[560px]" lines={lines} live={live} height={height} />
}

export default defineDoc({
  slug: 'log-stream',
  source: 'log-stream',
  summary: '新日志自动跟到底，往上翻时绝不把人拽回来。',
  controls: {
    live: { type: 'boolean', label: '还在输出', default: true },
    height: { type: 'number', label: '最大高度', default: 260, min: 120, max: 480, step: 20 },
    intervalMs: { type: 'number', label: '演示多快来一行', default: 900, min: 100, max: 2000, step: 100 },
  },
  render: (v) => <StreamingDemo {...v} />,
  code: ({ live, height, intervalMs }) => `import { useEffect, useState } from 'react'
import { LogStream, type LogLine } from '@/components/fastui/log-stream'

const firstLines: LogLine[] = [
  { id: 1, text: 'pnpm test notes', level: 'command' },
  { id: 2, text: '新增一条', level: 'success' },
  { id: 3, text: '刷新后保留：应有 2，实际 0', level: 'error' },
]

/** 演示用的假数据。换成你的日志流，返回取消订阅的函数。 */
function subscribe(onLine: (line: LogLine) => void) {
  let id = firstLines.length
  const timer = setInterval(() => onLine({ id: ++id, text: \`第 \${id} 行日志\` }), ${intervalMs})
  return () => clearInterval(timer)
}

export function Example({ live = ${live} }: { live?: boolean }) {
  const [lines, setLines] = useState(firstLines)

  useEffect(() => {
    if (!live) return
    // 只留最近 500 行，页面不会越来越慢
    return subscribe((line) => setLines((old) => [...old, line].slice(-500)))
  }, [live])

  return <LogStream lines={lines} live={live}${attrs({ height }, { height: 260 })} />
}`,
  thumb: () => <LogStream className="max-w-[260px]" height={150} lines={take(0, 5).map((line) => ({ ...line, text: line.text.trim() }))} />,
  examples: [
    {
      title: '还没有日志',
      render: () => <LogStream lines={[]} live />,
      code: `import { LogStream } from '@/components/fastui/log-stream'

export function WaitingForLogs() {
  return <LogStream lines={[]} live />
}`,
    },
  ],
  api: [
    { component: 'LogStream', props: [
      { name: 'lines', type: 'LogLine[]', description: '全部日志行。追加或从头部删掉旧行都可以。' },
      { name: 'live', type: 'boolean', default: 'false', description: '还会有新日志时传 true，末尾会有光标，出错会读给读屏用户。' },
      { name: 'height', type: 'number', default: '260', description: '最大高度，单位 px。内容少时会更矮。' },
      { name: 'label', type: 'string', default: "'运行日志'", description: '给读屏软件的名字。' },
      { name: 'emptyText', type: 'ReactNode', description: '没有日志时的文字。默认会按 live 变化。' },
    ] },
    { component: 'LogLine', props: [
      { name: 'id', type: 'string | number', description: '稳定且不重复。不要用数组下标。' },
      { name: 'text', type: 'string', description: '日志原文，空格和换行会保留。' },
      { name: 'level', type: "'info' | 'command' | 'success' | 'warning' | 'error'", default: "'info'", description: '决定行首符号和颜色。' },
    ] },
  ],
  whenToUse: ['看一条命令的实时输出', '排查失败时翻原始日志'],
  whenNot: ['给不看代码的人看进展，用时间线', '分开看每次工具调用，用工具活动'],
  keyboard: [{ keys: '↑ / ↓', action: '焦点在日志里时滚动，往上翻会停止跟随' }, { keys: 'End', action: '回到最新一行，恢复跟随' }],
  forAgents: [
    'text 里不要再写 $、✓、✗，用 level 表示',
    'id 必须稳定。从头部删旧行时，用下标会算错新增行数',
    '长日志只留最近几百到一千行，组件不做虚拟滚动',
    '不要在外层自己写滚到底的代码，会把正在往上翻的人拽走',
    '颜色控制符要先去掉，组件按纯文本显示',
  ],
})
