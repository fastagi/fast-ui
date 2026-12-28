import { Check } from 'lucide-react'
import { PreviewCompare } from '@/components/fastui/preview-compare'
import { cn } from '@/lib/utils'
import { attrs, defineDoc } from '../doc'

const tasks = ['检查 3 号机', '回复客户邮件', '补一份耗材']

function NotesScreen({ saved }: { saved: boolean }) {
  return (
    <div className="h-full bg-[var(--fu-surface)] p-[18px] text-[13px]">
      {tasks.map((task, i) => {
        const done = saved && i < 2
        return (
          <div key={task} className="flex h-[38px] items-center gap-2.5">
            <span className={cn('grid size-4 shrink-0 place-items-center rounded-[5px] border border-[var(--fu-ink-3)]', done && 'bg-[var(--fu-meter)] text-[var(--fu-surface)]')}>{done && <Check aria-hidden className="size-3" />}</span>
            <span className="truncate">{task}</span>
            <span className={cn('ml-auto shrink-0 text-[13px]', done ? 'text-[var(--fu-success-fg)]' : 'text-[var(--fu-ink-3)]')}>{done ? '已完成' : '未完成'}</span>
          </div>
        )
      })}
    </div>
  )
}

const picture = (title: string, fill: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240" font-family="sans-serif"><rect width="640" height="240" fill="${fill}"/><text x="320" y="132" font-size="34" text-anchor="middle">${title}</text></svg>`)}`
const oldShot = picture('便签', 'gainsboro')
const newShot = picture('交班便签', 'lightsteelblue')

export default defineDoc({
  slug: 'preview-compare',
  source: 'preview-compare',
  summary: '拖一下就能看出改之前和改之后差在哪。',
  restartOn: [],
  controls: {
    defaultPosition: { type: 'number', label: '分界位置', default: 50, min: 0, max: 100, step: 5 },
    beforeLabel: { type: 'text', label: '左边叫什么', default: '修复前，刷新后' },
    afterLabel: { type: 'text', label: '右边叫什么', default: '修复后，刷新后' },
  },
  render: (v) => <PreviewCompare key={v.defaultPosition} className="max-w-[520px]" before={<NotesScreen saved={false} />} after={<NotesScreen saved />} {...v} />,
  code: ({ defaultPosition, ...labels }) => `import { PreviewCompare } from '@/components/fastui/preview-compare'

const tasks = ['检查 3 号机', '回复客户邮件', '补一份耗材']

// 换成你的截图或真实界面，两边尺寸要一样
function NotesScreen({ saved }: { saved: boolean }) {
  return (
    <div className="h-full bg-[var(--fu-surface)] p-[18px] text-[13px]">
      {tasks.map((task, index) => (
        <div key={task} className="flex h-[38px] items-center justify-between">
          <span>{task}</span>
          <span className="text-[var(--fu-ink-2)]">{saved && index < 2 ? '已完成' : '未完成'}</span>
        </div>
      ))}
    </div>
  )
}

export function Example() {
  return (
    <PreviewCompare${attrs({ ...labels, defaultPosition }, { defaultPosition: 50 }, 4)}
      before={<NotesScreen saved={false} />}
      after={<NotesScreen saved />}
    />
  )
}`,
  thumb: () => <PreviewCompare before={<NotesScreen saved={false} />} after={<NotesScreen saved />} />,
  examples: [
    {
      title: '对比两张截图',
      note: '图片宽度撑满，两张用同样的尺寸。',
      render: () => <PreviewCompare before={<img src={oldShot} alt="标题是便签" className="block w-full" />} after={<img src={newShot} alt="标题是交班便签" className="block w-full" />} />,
      code: `import { PreviewCompare } from '@/components/fastui/preview-compare'

const before = ${JSON.stringify(oldShot)}
const after = ${JSON.stringify(newShot)}

export function Example() {
  return (
    <PreviewCompare
      before={<img src={before} alt="标题是便签" className="block w-full" />}
      after={<img src={after} alt="标题是交班便签" className="block w-full" />}
    />
  )
}`,
    },
  ],
  api: [{ component: 'PreviewCompare', props: [
    { name: 'before', type: 'ReactNode', description: '左边，改之前。图片或任意界面都行。' },
    { name: 'after', type: 'ReactNode', description: '右边，改之后。' },
    { name: 'beforeLabel', type: 'string', default: "'改之前'", description: '左上角说明。' },
    { name: 'afterLabel', type: 'string', default: "'改之后'", description: '右上角说明。' },
    { name: 'defaultPosition', type: 'number', default: '50', description: '一开始分界在哪，0 到 100，从左边算。' },
  ] }],
  whenToUse: ['界面改动需要人眼判断', '修完一个显示问题，给人看证据'],
  whenNot: ['看代码改动，用 DiffView', '两边布局完全不同，并排放更清楚'],
  keyboard: [
    { keys: '← / →', action: '移动分界，每次 2%' },
    { keys: 'Shift + ← / →', action: '每次移动 10%' },
    { keys: 'Home / End', action: '移到最左或最右' },
  ],
  forAgents: [
    'before 和 after 用同样的尺寸、数据和窗口宽度，否则比的不是改动',
    '里面只放静态内容，整块区域都用来拖动，按钮点不到',
    '图片要写 alt，说明两边各是什么样子',
  ],
})
