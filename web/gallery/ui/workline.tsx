import { ArrowUp, Check, FileText, GitMerge, KeyRound, RotateCcw, Terminal } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { Button } from '@/components/fastui/button'
import { StatusBadge, toneSurface, type Tone } from '@/components/fastui/status'
import { cn } from '@/lib/utils'

const stations = [
  ['派单', '一句话说清要什么'],
  ['执行', '每次工具调用都看得见'],
  ['等你', '只在需要时叫你'],
  ['验收', '逐条对证据'],
  ['交付', '合并并留下记录'],
] as const
const GATE = 2
const waits: Record<number, number> = { 0: 1600, 1: 2800, 3: 2400 }
const calls = [['读取', 'src/store/notes.ts', '0.1s'], ['执行', 'pnpm test notes', '4.2s'], ['修改', 'src/store/notes.ts', '1.8s']]
const checks = [['新增事项', '端到端测试'], ['刷新后状态保留', '端到端测试'], ['空内容不能提交', '单元测试']]

const Head = ({ icon, tone, label, badge }: { icon: ReactNode; tone: Tone; label: string; badge?: ReactNode }) => (
  <div className="flex items-center gap-2.5 text-[13px] text-[var(--fu-ink-2)]">
    <span className={cn('grid size-7 place-items-center rounded-lg [&_svg]:size-4', toneSurface[tone])}>{icon}</span>
    {label}
    <span className="ml-auto">{badge}</span>
  </div>
)
const Rows = ({ rows, mono }: { rows: string[][]; mono?: boolean }) => (
  <div className="overflow-hidden rounded-[10px] border border-[var(--fu-line)] text-[13px]">
    {rows.map((row, i) => (
      <div key={i} className="fu-in flex items-center gap-3 border-t border-[var(--fu-line)] px-3.5 py-2.5 first:border-t-0" style={{ animationDelay: `${i * 500}ms`, animationFillMode: 'backwards' }}>
        {row.length === 3 && <span className="shrink-0 text-[var(--fu-ink-2)]">{row[0]}</span>}
        <span className={cn('truncate', mono && 'font-[family-name:var(--fu-mono)]')}>{row.at(-2)}</span>
        <span className="ml-auto shrink-0 tabular-nums text-[var(--fu-ink-3)]">{row.at(-1)}</span>
      </div>
    ))}
  </div>
)

/** The home page demo: work runs by itself, then stops at the gate until the visitor decides. */
export function Workline() {
  const [step, setStep] = useState(0)
  const [rejected, setRejected] = useState(false)
  useEffect(() => {
    if (!(step in waits)) return
    const timer = setTimeout(() => setStep(step + 1), waits[step])
    return () => clearTimeout(timer)
  }, [step])
  const go = (to: number) => { setRejected(false); setStep(to) }
  const title = 'text-xl font-semibold leading-[30px]'
  const panels = [
    <><Head icon={<ArrowUp />} tone="neutral" label="新需求" /><p className={title}>刷新后完成状态丢了，修一下，再补一条测试。</p><div className="flex items-center gap-2 text-[13px] text-[var(--fu-ink-2)]"><AgentAvatar name="前端员工" size={24} />指派给前端员工</div></>,
    <><Head icon={<Terminal />} tone="running" label="修改代码" badge={<StatusBadge tone="running">运行中</StatusBadge>} /><Rows rows={calls} mono /></>,
    rejected
      ? <><Head icon={<KeyRound />} tone="neutral" label="权限申请" badge={<StatusBadge>已拒绝</StatusBadge>} /><p className={title}>不装新依赖，改用浏览器自带存储</p><p className="text-sm leading-[22px] text-[var(--fu-ink-2)]">员工收到了你的决定，会换一种做法继续。</p><Button variant="secondary" className="self-start" onClick={() => go(3)}>看它继续</Button></>
      : <><Head icon={<KeyRound />} tone="attention" label="权限申请" badge={<StatusBadge tone="attention" className="fu-pop">等你处理</StatusBadge>} /><p className={title}>允许安装 <span className="font-[family-name:var(--fu-mono)] text-lg">zustand</span>？</p><p className="text-sm leading-[22px] text-[var(--fu-ink-2)]">保存状态需要一个本地存储库，会改 package.json 和锁文件。</p><div className="flex gap-2"><Button onClick={() => go(3)}>允许并继续</Button><Button variant="secondary" onClick={() => setRejected(true)}>拒绝</Button></div></>,
    <><Head icon={<FileText />} tone="running" label="逐条验收" badge={<StatusBadge tone="running">检查中</StatusBadge>} /><Rows rows={checks} /></>,
    <><Head icon={<GitMerge />} tone="success" label="PR 已合并" badge={<StatusBadge tone="success">已交付</StatusBadge>} /><p className={title}>刷新后，完成状态还在</p><p className="text-sm leading-[22px] text-[var(--fu-ink-2)]">2 个文件，<span className="text-[var(--fu-success-fg)]">+24</span> <span className="text-[var(--fu-danger-fg)]">−6</span>，3 条验收都有证据。</p><Button variant="secondary" className="self-start" icon={<RotateCcw aria-hidden className="size-4" />} onClick={() => go(0)}>再看一遍</Button></>,
  ]
  return (
    <div className="mt-12">
      <ol className="relative m-0 grid list-none grid-cols-5 p-0">
        <span aria-hidden className="absolute left-0 right-0 top-[9px] h-0.5 bg-[var(--fu-line)]" />
        <span aria-hidden className="absolute left-0 top-[9px] h-0.5 bg-[var(--fu-meter)] transition-[width] duration-[600ms] motion-reduce:transition-none" style={{ width: step === 4 ? '100%' : `${step * 20}%` }} />
        {stations.map(([name, note], i) => {
          const done = i < step || step === 4
          const now = i === step && !done
          return (
            <li key={name} className="relative">
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)} className="flex w-full cursor-pointer flex-col items-start gap-2.5 pr-2 text-left">
                <span className={cn('grid size-5 place-items-center rounded-full border-2 bg-[var(--fu-bg)] transition-colors duration-[240ms]', done ? 'border-[var(--fu-soft)] bg-[var(--fu-soft)] text-[var(--fu-on-soft)]' : now ? (i === GATE ? 'border-[var(--fu-attention-dot)] bg-[var(--fu-attention-bg)]' : 'border-[var(--fu-running-dot)]') : 'border-[var(--fu-ink-3)]')}>
                  {done && <Check aria-hidden strokeWidth={3} className="fu-draw size-3" />}
                  {now && <span className={cn('size-2 rounded-full', i === GATE ? 'bg-[var(--fu-attention-dot)]' : 'bg-[var(--fu-running-dot)]')} />}
                </span>
                <span className="text-[15px] font-semibold">{name}</span>
                <span className="hidden text-[13px] leading-[18px] text-[var(--fu-ink-3)] sm:block">{note}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="mt-6 flex min-h-[340px] items-center justify-center rounded-[20px] bg-[var(--fu-side)] p-4 sm:p-10">
        <div aria-live="polite" className="w-full max-w-[560px] rounded-2xl border border-[var(--fu-line)] bg-[var(--fu-surface)] p-6">
          <div key={`${step}${rejected}`} className="fu-in flex min-h-[176px] flex-col gap-4">{panels[step]}</div>
        </div>
      </div>
    </div>
  )
}
