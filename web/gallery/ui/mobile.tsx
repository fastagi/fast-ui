import { TaskBoard } from '@/components/fastui/motion-gestures'
import { MotionIcon } from '@/components/fastui/motion-icons'
import { SlidingChoice } from '@/components/fastui/interaction'
import { Slider } from '@/components/fastui/slider'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Layers,
  Plus,
  Search,
  X,
  ArrowUpRight,
  BatteryFull,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListChecks,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Signal,
  Users,
  Wifi,
} from 'lucide-react'
import { AgentSprite } from '@/components/fastui/agent-sprite'
import { Button } from '@/components/fastui/button'
import { StatusBadge } from '@/components/fastui/status'
import { useEnglish } from '../locale'
import { Link, useScreenSelection } from '../router'
import { Reveal, usePhoneTransition } from './mobile-motion'
import { Operations } from './mobile-ops'
import { Studio } from './mobile-studio'
import { Access, roles } from './mobile-access'
import { initialDemo, Hold, type Demo } from './mobile-parts'
import { Input } from '@/components/fastui/field'
import { screens, screenIds, flows, legacy, groups, sections, type Screen } from '../mobile'
import { Snapshot } from './snapshot'
import { CopyButton } from './copy'
import './mobile.css'
import './mobile-flow.css'

const agents = [
  {
    kind: 'drift',
    name: ['小蓝', 'Drift'],
    role: ['前端开发', 'Frontend'],
    task: ['更新结算页面', 'Update checkout'],
    percent: 75,
  },
  {
    kind: 'spark',
    name: ['星芒', 'Spark'],
    role: ['产品分析', 'Product'],
    task: ['整理用户反馈', 'Summarize feedback'],
    percent: 64,
  },
  {
    kind: 'pixel',
    name: ['方方', 'Pixel'],
    role: ['后端开发', 'Backend'],
    task: ['优化查询性能', 'Optimize queries'],
    percent: 42,
  },
  {
    kind: 'bloom',
    name: ['花朵', 'Bloom'],
    role: ['界面设计', 'Design'],
    task: ['补齐图标规范', 'Update icon guide'],
    percent: 100,
  },
  {
    kind: 'mint',
    name: ['薄荷', 'Mint'],
    role: ['安全审查', 'Security'],
    task: ['检查访问权限', 'Audit access'],
    percent: 100,
  },
] as const
const nav = [
  ['team', Users],
  ['tasks', ListChecks],
  ['activity', Activity],
] as const
type Flow = (typeof flows)[number]
function Device({ start, flow }: { start: Screen; flow?: Flow }) {
  const en = useEnglish(),
    i = en ? 1 : 0
  const t = (a: string, b: string) => (en ? b : a)
  const [s, setDemo] = useState(initialDemo)
  const patch = (change: Partial<Demo>) => setDemo((prev) => ({ ...prev, ...change }))
  const [backward, setBackward] = useState(false)
  const [screen, show] = useState(start)
  const [epoch, reset] = useState(0)
  const [who, select] = useState(0)
  const [decision, decide] = useState<'allow' | 'deny'>()
  const [prefs, setPrefs] = useState(() => agents.map(() => ({ mode: flow?.id === 'settings' ? 0 : 1, notify: true })))
  const [draft, write] = useState(() => agents.map(() => '' as string))
  const [messages, send] = useState<string[][]>(() => agents.map(() => []))
  const [find, setFind] = useState(false)
  const [term, setTerm] = useState('')
  const [pending, filter] = useState(false)
  const target = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const prepare = usePhoneTransition(target, screen, epoch)
  const scrollMemory = useRef(new Map<Screen, number>())
  const people = useRef<number[]>([])
  const agentsHere = agents.map((a, j) =>
    s.created && j === 0
      ? { ...a, name: [s.name, s.name], kind: roles[s.role], role: [s.connected.join(' · '), s.connected.join(' · ')] }
      : a,
  )
  const agent = agentsHere[who],
    pref = prefs[who]
  const first = flow?.id === 'first'
  const incident = flow?.id === 'incident' || s.rollback
  const autonomic = flow?.id === 'settings'
  const revisited =
    (screen === 'research' && s.source) ||
    (screen === 'health' && s.repaired) ||
    (screen === 'time' && s.history.includes('profile')) ||
    (screen === 'answer' && s.paid)
  const step = flow ? (revisited ? flow.steps.lastIndexOf(screen) : flow.steps.indexOf(screen)) : -1
  const visited = (index: number) => !!flow && index < step && s.history.includes(flow.steps[index])
  const progress = (index: number) => (index === 0 && decision === 'allow' ? 100 : agents[index].percent)
  const status = (index: number) =>
    index === 0 && decision !== 'allow' ? (
      <StatusBadge tone={decision ? 'danger' : 'attention'}>
        {decision ? t('已拒绝', 'Denied') : t('待授权', 'Review')}
      </StatusBadge>
    ) : progress(index) === 100 ? (
      <StatusBadge tone="success">{t('已完成', 'Done')}</StatusBadge>
    ) : (
      <StatusBadge tone="running">{t('进行中', 'Active')}</StatusBadge>
    )
  const open = (id: Screen, index = who, reverse = false) => {
    if (id === screen && who === index) return
    scrollMemory.current.set(screen, body.current?.scrollTop || 0)
    prepare(id, reverse)
    setBackward(reverse)
    if (id !== screen) people.current = [...people.current, who].slice(-30)
    if (id !== screen) setDemo((prev) => ({ ...prev, history: [...prev.history, screen].slice(-30) }))
    select(index)
    show(id)
  }
  const update = (value: Partial<typeof pref>) => {
    if (value.mode !== undefined) patch({ permission: value.mode })
    setPrefs(prefs.map((p, j) => (j === who ? { ...p, ...value } : p)))
  }
  const modes = en ? ['Ask first', 'Ask on risk', 'Read only'] : ['逐次确认', '风险确认', '仅读取']
  useLayoutEffect(() => {
    const el = body.current
    if (el)
      el.scrollTop =
        backward && scrollMemory.current.has(screen)
          ? scrollMemory.current.get(screen)!
          : screen === 'chat'
            ? el.scrollHeight
            : 0
  }, [screen, backward, messages, who, epoch])
  const title = screens[start][i]
  const sprite = (index: number, size = 40) => <AgentSprite kind={agentsHere[index].kind} size={size} />
  const goBack = () => {
    const prev = s.history.at(-1)
    if (prev) {
      prepare(prev, true)
      select(people.current.pop() ?? who)
      patch({ history: s.history.slice(0, -1) })
      setBackward(true)
      show(prev)
    } else open('team')
  }
  const extra = !['team', 'chat', 'approval', 'tasks', 'activity', 'profile'].includes(screen)
  const props = { screen, s, patch, t, en, go: (id: Screen) => open(id), flow: flow?.id }
  const approve = () => {
    if (incident) {
      patch({ repaired: true, rollback: false })
      open('health')
      return
    }
    decide('allow')
    open(first ? 'tasks' : 'activity', 0)
  }
  const prompt = [
    title,
    screens[screen][i],
    ...(extra ? [] : [agents[who].name[i]]),
    ...(extra ? [] : [modes[pref.mode]]),
    ...(extra ? [] : [who === 0 ? decision || 'pending' : progress(who) + '%']),
  ].join(' · ')
  const outcomes: Record<string, boolean> = {
    review: who === 0 && !!decision,
    first: s.created && !!s.connected.length && s.roleAnswer && decision === 'allow',
    incident: s.repaired,
    settings: s.permission === 1,
    research: s.source && s.report && s.weekly,
    image: !!s.idea && s.saved.length > 0 && s.version > 0,
    chat: !!s.files.length && s.messages.length > 0 && s.citation && s.notes.length > 0,
    voice: s.summary,
    login: s.logged,
    paywall: s.paid,
    track: messages[who].length > 0,
  }
  const complete = flow && step === flow.steps.length - 1 && outcomes[flow.id]
  const [expanded, expand] = useState(-1)

  const resetAll = () => {
    people.current = []
    scrollMemory.current.clear()
    expand(-1)
    setDemo(initialDemo())
    setBackward(false)
    show(start)
    select(0)
    decide(undefined)
    setFind(false)
    setTerm('')
    filter(false)
    setPrefs(agents.map(() => ({ mode: autonomic ? 0 : 1, notify: true })))
    write(agents.map(() => ''))
    send(agents.map(() => []))
    reset(epoch + 1)
  }
  const team = agentsHere
    .map((a, j) => ({ a, j }))
    .filter(({ a }) => [...a.name, ...a.role, ...a.task].join(' ').toLowerCase().includes(term.trim().toLowerCase()))
  const frame = (
    <div
      className="mb-device"
      data-accent={s.accent}
      data-screen={screen}
      data-back={backward}
      ref={target}
      key={epoch}
    >
      <div className="mb-system" aria-hidden>
        <b>9:41</b>
        <span>
          <Signal size={14} />
          <Wifi size={14} />
          <BatteryFull size={17} />
        </span>
      </div>
      <div className="mf-page" key={screen}>
        {extra || screen === 'chat' || screen === 'profile' || screen === 'approval' ? (
          <div className="mb-head">
            <button aria-label={t('返回', 'Back')} onClick={goBack}>
              <ChevronLeft size={20} />
            </button>
            <strong>
              {screen === 'chat' && sprite(who, 25)}
              {screen === 'chat' ? agent.name[i] : screens[screen][i]}
            </strong>
            {screen === 'chat' ? (
              <button aria-label={t('设置', 'Settings')} onClick={() => open('profile')}>
                <Settings2 size={18} />
              </button>
            ) : (
              <span />
            )}
          </div>
        ) : (
          <div className="mb-title">
            <h3>{screen === 'team' ? t('智能体', 'Agents') : screens[screen][i]}</h3>
            {screen === 'team' && (
              <>
                <button
                  aria-label={t('搜索智能体', 'Search agents')}
                  aria-expanded={find}
                  onClick={() => {
                    setFind(!find)
                    setTerm('')
                  }}
                >
                  {find ? <X size={17} /> : <Search size={17} />}
                </button>
                <button aria-label={t('新增智能体', 'New agent')} onClick={() => open('create')}>
                  <Plus size={19} />
                </button>
              </>
            )}
          </div>
        )}
        <div className="mb-body" key={screen} ref={body}>
          {extra &&
            (groups[2].includes(screen) || screen === 'brief' || screen === 'live' ? (
              <Operations {...props} />
            ) : groups[3].includes(screen) || groups[4].includes(screen) ? (
              <Studio {...props} />
            ) : (
              <Access {...props} />
            ))}
          {screen === 'team' && (
            <>
              {s.logged && <p>{t('欢迎，', 'Welcome, ') + s.nickname}</p>}
              {find && (
                <Input
                  type="search"
                  autoFocus
                  aria-label={t('筛选智能体', 'Filter agents')}
                  placeholder={t('名字或任务', 'Name or task')}
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                />
              )}
              {!team.length && <p role="status">{t('没有匹配的智能体', 'No matching agents')}</p>}
              {['pending', 'running', 'done'].map((state, k) => {
                const members = team.filter(
                  ({ j }) =>
                    (j === 0 && !decision ? 0 : progress(j) < 100 && !(j === 0 && decision === 'deny') ? 1 : 2) === k,
                )
                return !members.length ? null : (
                  <div className="mb-team-group" key={state}>
                    <div className="mb-sub">
                      {(en ? ['Needs you', 'Working', 'Recent'] : ['待处理', '进行中', '最近结束'])[k]}{' '}
                      <span>{members.length}</span>
                    </div>
                    {members.map(({ a, j }) => (
                      <div key={j} className="mb-team-item">
                        <div className="mb-line">
                          <button
                            className="mb-person"
                            title={a.role[i]}
                            aria-label={[
                              a.name[i],
                              a.role[i],
                              k === 0
                                ? t('待授权', 'Review')
                                : j === 0 && decision === 'deny'
                                  ? t('已拒绝', 'Denied')
                                  : k === 1
                                    ? t('进行中', 'Active')
                                    : t('已完成', 'Done'),
                            ].join(' ')}
                            onClick={() => open('chat', j)}
                          >
                            {sprite(j, 36)}
                            <span>
                              <b>{a.name[i]}</b>
                              <small>
                                {k === 0
                                  ? t('更新结算页需要安装 zustand。', 'Checkout needs the zustand package.')
                                  : j === 0 && decision === 'deny'
                                    ? t('已拒绝安装', 'Installation denied')
                                    : a.task[i]}
                              </small>
                            </span>
                            <time>{['09:36', '09:34', '09:28', '09:12', '08:56'][j]}</time>
                          </button>
                          <button
                            aria-label={a.name[i] + ' ' + t('设置', 'settings')}
                            onClick={() => open('profile', j)}
                          >
                            <Settings2 size={15} />
                          </button>
                        </div>
                        {k === 0 && (
                          <div className="mb-inline">
                            <Button size="sm" variant="secondary" onClick={() => open('approval', 0)}>
                              {t('查看授权请求', 'Review request')}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => open('chat', 0)}>
                              {t('追问', 'Ask')}
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              })}
            </>
          )}
          {screen === 'chat' && (
            <>
              <div className="mb-date">{t('今天', 'Today')} · 09:32</div>
              <div className="mb-user">{t('帮我看看任务进度', 'How is the task going?')}</div>
              <div className="mb-speaker">
                {sprite(who, 28)}
                {agent.name[i]}
              </div>
              <p>
                {agent.task[i]} · {progress(who)}%
              </p>
              {s.created && who === 0 && !s.roleAnswer ? (
                <div className="mb-card">
                  <b>{t('先处理哪一项？', 'What should I do first?')}</b>
                  {[t('检查结算页', 'Review checkout'), t('检查状态管理', 'Review state')].map((a) => (
                    <Button key={a} variant="secondary" onClick={() => patch({ roleAnswer: true, answer: a })}>
                      {a}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="mb-card">
                  {who === 0 && s.answer && <small>{s.answer}</small>}
                  <strong>
                    {who === 0 ? <ShieldCheck size={17} /> : <ListChecks size={17} />}
                    {who === 0 ? t('安装依赖', 'Install dependency') : agent.task[i]}
                  </strong>
                  {who === 0 && !decision && (
                    <p>
                      {t(
                        '用于保留结算草稿，仅修改当前项目的依赖文件。',
                        'Keeps checkout drafts. Changes project dependencies only.',
                      )}
                    </p>
                  )}
                  {who === 0 && <code>{s.editing ? 'pnpm add -D zustand' : 'pnpm add zustand'}</code>}
                  {who === 0 && !decision ? (
                    <Button variant="secondary" onClick={() => open('approval')}>
                      {t('查看授权请求', 'Review request')}
                    </Button>
                  ) : (
                    <button className="mb-between" onClick={() => open('activity')}>
                      {status(who)}
                      <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              )}
              {who !== 0 && (
                <button className="mb-setting" onClick={() => open('chat', 0)}>
                  {t('交接给前端', 'Hand off to frontend')} →
                </button>
              )}
              {messages[who].map((msg, j) => (
                <div key={j}>
                  <div className="mb-user">{msg}</div>
                  <small>{t('已加入队列 · 演示', 'Queued · Demo')}</small>
                </div>
              ))}
            </>
          )}
          {screen === 'approval' && (
            <div className="mb-approval">
              <div className="mb-orbit">
                <div className="mb-context">
                  <small>{incident ? 'RUN 2048' : agent.name[i]}</small>
                  <b>{incident ? t('同步中断', 'Sync interrupted') : agent.task[i]}</b>
                </div>
                <AgentSprite kind={incident ? 'ember' : agent.kind} size={76} animated />
              </div>
              <div className="mb-card">
                <small>{incident ? 'RUN 2048' : agent.name[i] + ' · ' + agent.role[i]}</small>
                <h4>
                  {incident
                    ? t('回退权限变更？', 'Restore write access?')
                    : t('允许安装依赖吗？', 'Allow installation?')}
                </h4>
                <p>
                  {incident
                    ? t('恢复工作区写入并重试任务。', 'Restore workspace writes and retry.')
                    : t(
                        '仅在当前项目中添加状态管理库，会修改以下两个文件。',
                        'Add a state library to this project only. Two files will change.',
                      )}
                </p>
                <code>
                  {incident ? 'workspace: read → write' : s.editing ? 'pnpm add -D zustand' : 'pnpm add zustand'}
                </code>

                {!incident && (
                  <button aria-pressed={s.editing} onClick={() => patch({ editing: !s.editing })}>
                    {s.editing ? t('仅开发依赖 ✓', 'Dev only ✓') : t('改为开发依赖', 'Use dev dependency')}
                  </button>
                )}
                {!incident && (
                  <div className="mb-files">
                    <span>package.json</span>
                    <span>pnpm-lock.yaml</span>
                  </div>
                )}
                <small>{t('长按允许，或轻触两次确认', 'Hold to allow or tap twice')}</small>
                {decision && !incident ? (
                  <button className="mb-between" onClick={() => open('activity')}>
                    {status(0)}
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <div className="mb-actions">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (incident) {
                          open('incident')
                          return
                        }
                        decide('deny')
                        open('activity', 0)
                      }}
                    >
                      {t('拒绝', 'Deny')}
                    </Button>
                    <Hold key={String(s.editing)} allow={approve} disabled={prefs[0].mode === 2} en={en} />
                  </div>
                )}
                {prefs[0].mode === 2 && (
                  <button onClick={() => open('profile', 0)}>
                    {t('当前仅读取，修改权限', 'Read only · Edit permissions')}
                  </button>
                )}
              </div>
            </div>
          )}
          {screen === 'tasks' && (
            <>
              {first && decision === 'allow' && (
                <div className="mb-summary">
                  {s.answer} · {t('已完成', 'Done')}
                </div>
              )}
              <SlidingChoice
                buttons
                label={t('任务视图', 'Task view')}
                value={s.board ? 'board' : 'list'}
                onChange={(view) => patch({ board: view === 'board' })}
                items={[
                  { id: 'list', label: t('列表', 'List') },
                  { id: 'board', label: t('关注看板', 'Focus board') },
                ]}
              />
              <button className="mb-filter" aria-pressed={pending} onClick={() => filter(!pending)}>
                {pending && <Check size={14} />}
                {t('仅未完成', 'Incomplete only')}
              </button>
              {s.board ? (
                <>
                  <small>
                    {t(
                      '拖动或点箭头调整关注，不改变进度。',
                      'Move tasks to prioritize them without changing progress.',
                    )}
                  </small>
                  <TaskBoard
                    columns={en ? ['Other', 'Focus'] : ['其他任务', '重点关注']}
                    moveLabel={t('移至另一列', 'Move across')}
                    onOpen={(id) => open('activity', Number(id))}
                    tasks={agentsHere.flatMap((agent, j) =>
                      pending && progress(j) === 100
                        ? []
                        : [
                            {
                              id: String(j),
                              title: agent.task[i],
                              detail: agent.name[i] + ' · ' + progress(j) + '%',
                              done: s.focusTasks.includes(j),
                            },
                          ],
                    )}
                    onChange={(next) =>
                      patch({
                        focusTasks: agentsHere.flatMap((_, j) =>
                          (next.find((item) => item.id === String(j))?.done ?? s.focusTasks.includes(j)) ? [j] : [],
                        ),
                      })
                    }
                  />
                </>
              ) : (
                agentsHere.map((a, j) =>
                  pending && progress(j) === 100 ? null : (
                    <div className="mb-card mb-task" key={a.kind}>
                      <button onClick={() => open('activity', j)}>
                        <strong>
                          {sprite(j, 30)}
                          {a.task[i]}
                          <ChevronRight size={15} />
                        </strong>
                      </button>
                      <button
                        className="mx-progress"
                        onClick={() => expand(expanded === j ? -1 : j)}
                        aria-label={t('子任务', 'Subtasks') + ' ' + (j + 1)}
                        aria-expanded={expanded === j}
                      >
                        <span className="mb-segments" aria-hidden>
                          {[0, 1, 2].map((n) => (
                            <i
                              key={n}
                              style={
                                {
                                  '--done': Math.max(0, Math.min(100, progress(j) * 3 - n * 100)) + '%',
                                } as React.CSSProperties
                              }
                            />
                          ))}
                        </span>
                      </button>
                      <Reveal open={expanded === j}>
                        <div className="mx-stack">
                          {(en ? ['Plan', 'Execute', 'Review'] : ['计划', '执行', '验收']).map((line, k) => (
                            <small key={k}>
                              {progress(j) >= ((k + 1) * 100) / 3 ? '✓' : '○'} {line}
                            </small>
                          ))}
                          {j === 0 && decision === 'deny' && (
                            <Button
                              onClick={() => {
                                decide(undefined)
                                open('approval', 0)
                              }}
                            >
                              {t('重试', 'Retry')}
                            </Button>
                          )}
                        </div>
                      </Reveal>
                      <span className="mb-between">
                        {status(j)}
                        <small>{progress(j)}%</small>
                      </span>
                    </div>
                  ),
                )
              )}
            </>
          )}
          {screen === 'activity' && (
            <>
              <div className="mb-speaker">
                {sprite(who)}
                <span>
                  {agent.name[i]}
                  <small>{agent.task[i]}</small>
                </span>
              </div>
              {[
                t('收到任务', 'Task received'),
                t('检查上下文', 'Checked context'),
                who === 0 ? t('申请安装依赖', 'Requested access') : t('执行计划', 'Working on plan'),
              ].map((line, j) => (
                <div key={j} className="mb-event">
                  <Check size={15} />
                  {line}
                  <small>09:{32 + j * 2}</small>
                </div>
              ))}
              <div className="mb-event">
                {progress(who) === 100 ? <Check size={15} /> : <Clock3 size={15} />}
                {status(who)}
                <small>09:41</small>
              </div>
              {who === 0 && decision && (
                <p>
                  {decision === 'allow'
                    ? t('已允许一次，模拟安装完成。', 'Allowed once. Simulated install complete.')
                    : t('已拒绝，未修改项目。', 'Denied. No files changed.')}
                </p>
              )}
              {who === 0 && decision && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    decide(undefined)
                    open('approval')
                  }}
                >
                  {t('撤销决定', 'Undo decision')}
                </Button>
              )}
              <Button variant="secondary" onClick={() => open('chat')}>
                {t('进入对话', 'Open chat')}
              </Button>
            </>
          )}
          {screen === 'profile' && (
            <>
              <div className="mb-profile">
                {sprite(who, 82)}
                <h4>{agent.name[i]}</h4>
                <small>{agent.role[i]}</small>
              </div>
              <div className="mb-sub">{t('操作权限', 'Permissions')}</div>
              <p className="mb-scope">
                {
                  [
                    t('每次执行前询问。', 'Ask before each action.'),
                    t('自动读取，写入时确认。', 'Read automatically. Ask before writes.'),
                    t('禁止写入和安装依赖。', 'Block writes and installs.'),
                  ][pref.mode]
                }
              </p>
              <Slider
                min={0}
                max={2}
                value={pref.mode}
                aria-label={t('权限级别', 'Permission level')}
                aria-valuetext={modes[pref.mode]}
                onChange={(e) => update({ mode: Number(e.target.value) })}
                className="mx-permission"
              />
              {modes.map((mode, j) => (
                <button
                  key={mode}
                  className="mb-setting"
                  aria-pressed={pref.mode === j}
                  onClick={() => update({ mode: j })}
                >
                  {mode}
                  {pref.mode === j && <Check size={17} />}
                </button>
              ))}
              <label className="mb-setting">
                {t('完成通知', 'Notify on completion')}
                <input
                  type="checkbox"
                  role="switch"
                  checked={pref.notify}
                  onChange={() => update({ notify: !pref.notify })}
                />
              </label>
              <button className="mb-setting" onClick={() => open('schedule')}>
                {t('定时任务', 'Schedules')} →
              </button>
              <button className="mb-setting" onClick={() => open('connect')}>
                {t('连接应用', 'Connect apps')} →
              </button>
              <Button onClick={() => open(autonomic ? 'time' : 'chat')}>
                {autonomic ? t('查看时间变化', 'Compare time') : t('返回对话', 'Back to chat')}
              </Button>
            </>
          )}
        </div>
        {screen === 'chat' ? (
          <form
            className="mb-compose"
            onSubmit={(event) => {
              event.preventDefault()
              if (!draft[who].trim()) return
              send(messages.map((list, j) => (j === who ? [...list, draft[j].trim()] : list)))
              write(draft.map((s, j) => (j === who ? '' : s)))
            }}
          >
            <input
              placeholder={t('输入消息', 'Message')}
              aria-label={t('输入消息', 'Message')}
              value={draft[who]}
              onChange={(e) => write(draft.map((s, j) => (j === who ? e.target.value : s)))}
            />
            <button disabled={!draft[who].trim()} aria-label={t('发送', 'Send')}>
              <MotionIcon name="send" width={18} height={18} />
            </button>
          </form>
        ) : (
          !extra &&
          screen !== 'approval' &&
          screen !== 'profile' && (
            <div className="mb-nav fu-material">
              {nav.map(([key, Icon], j) => (
                <button aria-pressed={screen === key} key={key} onClick={() => open(key)}>
                  <Icon size={18} />
                  {en ? ['Agents', 'Tasks', 'Activity'][j] : ['智能体', '任务', '记录'][j]}
                </button>
              ))}
            </div>
          )
        )}
      </div>
      <i className="mb-home" aria-hidden />
    </div>
  )
  const tools = (
    <div className="mb-tools">
      <b>
        {flow ? (
          <span className="mf-stage-name">
            {screens[screen][i]}
            <small>{t('本地演示', 'Demo')}</small>
          </span>
        ) : (
          <Link href={'/mobile?screen=' + start}>{title}</Link>
        )}
      </b>
      <button title={t('重置预览', 'Reset preview')} aria-label={t('重置预览', 'Reset preview')} onClick={resetAll}>
        <RotateCcw size={15} />
      </button>
      <Snapshot target={target} title={screens[screen][i]} name={'Mobile-' + screen} settings={prompt} />
    </div>
  )
  return (
    <section aria-label={flow ? flow.name[i] : title} className={flow ? 'mb-flow' : 'mb-unit'}>
      <div>
        {tools}
        <div className="mf-stage">{frame}</div>
      </div>
      {flow && (
        <div className="mb-guide">
          <div className="mf-kicker">
            <Layers size={14} />
            {t('交互流程', 'Interactive flow')}
            <span>
              {step < 0 ? '—' : step + 1} / {flow.steps.length}
            </span>
          </div>
          <h2>{flow.name[i]}</h2>
          <p>{flow.hint[i]}</p>
          <div className="mx-steps" aria-label={t('步骤', 'Steps')}>
            {flow.steps.map((_, j) => (
              <i key={j} data-seen={j === step || visited(j)} />
            ))}
          </div>
          {flow.steps.map((id, j) => (
            <button
              key={j}
              aria-current={j === step ? 'step' : undefined}
              disabled={j > 0 && flow.steps.indexOf(id) !== j && j !== step && !outcomes[flow.id]}
              onClick={() => open(id, flow.id === 'review' ? 0 : who, j < step)}
            >
              <span>{visited(j) ? <Check size={14} /> : j + 1}</span>
              {j > 0 && flow.steps.indexOf(id) !== j
                ? ((
                    {
                      health: t('复查健康', 'Verify recovery'),
                      research: t('研究报告', 'Read findings'),
                      time: t('对比耗时', 'Compare time'),
                      answer: t('继续问答', 'Resume chat'),
                    } as Partial<Record<Screen, string>>
                  )[id] ?? screens[id][i])
                : screens[id][i]}
              {step === j ? <i className="mf-live" /> : <ChevronRight size={15} />}
            </button>
          ))}
          {complete && (
            <strong role="status">
              <Check size={17} />
              {t('流程完成', 'Flow complete')}
            </strong>
          )}
          <div className="mf-guide-tools">
            <Button
              variant="ghost"
              size="sm"
              disabled={!s.history.length}
              icon={<ArrowLeft size={14} />}
              onClick={goBack}
            >
              {t('上一步', 'Go back')}
            </Button>
            <CopyButton
              text={flow.hint[i] + '\n' + flow.steps.map((k) => screens[k][i]).join(' → ')}
              label={t('复制流程', 'Copy flow')}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export function Mobile() {
  const en = useEnglish(),
    i = en ? 1 : 0
  const flowId = useScreenSelection('flow')
  const active = [...flows, ...legacy].find((f) => f.id === flowId)
  const current = flows.findIndex((f) => f.id === active?.id)
  const item = useScreenSelection('screen')
  const [group, filter] = useState(0)
  const [query, search] = useState('')
  const track = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const row = track.current
    if (!row) return
    const reveal = () => {
      const active = row.querySelector<HTMLElement>('[aria-current]')
      if (active && row.scrollWidth > row.clientWidth)
        row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(row)
    return () => observer.disconnect()
  }, [active, en])
  const single = screenIds.find((id) => id === item)
  const visible = groups[group].filter((id) =>
    [id, ...screens[id]].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <article className="mobile-gallery" data-flow={active?.id}>
      <header>
        <div>
          <h1 className="gallery-title">{en ? 'Mobile' : '移动端'}</h1>
          <p>
            {en
              ? 'Open a screen or follow a flow. All interactions are simulated locally.'
              : '点击标题体验单屏，或选择连续流程。操作仅在本地模拟。'}
          </p>
        </div>
        {active && current >= 0 ? (
          <div className="mf-cycle">
            <Link
              aria-label={en ? 'Previous flow' : '上一条流程'}
              href={'/mobile?flow=' + flows[(current + flows.length - 1) % flows.length].id}
            >
              <ArrowLeft size={16} />
            </Link>
            <span>
              {String(current + 1).padStart(2, '0')} / {flows.length}
            </span>
            <Link
              aria-label={en ? 'Next flow' : '下一条流程'}
              href={'/mobile?flow=' + flows[(current + 1) % flows.length].id}
            >
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <Button variant="secondary" asChild>
            <Link className="gap-2" href="/sprites">
              {en ? 'Sprites' : '精灵图鉴'}
              <ArrowUpRight size={15} />
            </Link>
          </Button>
        )}
      </header>
      <div className="mb-options">
        <Link aria-current={!active ? 'page' : undefined} href="/mobile">
          {en ? 'Screens' : '界面'} · {screenIds.length}
        </Link>
        <Link aria-current={active ? 'page' : undefined} href={'/mobile?flow=' + (active?.id ?? flows[0].id)}>
          {en ? 'Flows' : '流程'} · {flows.length}
        </Link>
      </div>
      {active ? (
        <>
          <div className="mb-flows" ref={track}>
            {flows.map((f) => (
              <Link aria-current={active === f ? 'page' : undefined} key={f.id} href={'/mobile?flow=' + f.id}>
                {f.name[i]}
              </Link>
            ))}
          </div>
          <Device key={active.id} start={active.steps[0]} flow={active} />
        </>
      ) : (
        <>
          {single ? (
            <Link className="mb-setting" href="/mobile">
              ← {en ? 'All screens' : '全部界面'}
            </Link>
          ) : (
            <div className="mx-browser">
              <div className="mx-wrap">
                {sections.map((g, j) => (
                  <button key={j} aria-pressed={group === j} onClick={() => filter(j)}>
                    {g[i]} · {groups[j].length}
                  </button>
                ))}
              </div>
              <Input
                type="search"
                value={query}
                aria-label={en ? 'Search screens' : '搜索界面'}
                placeholder={en ? 'Search screens' : '搜索界面'}
                onChange={(e) => search(e.target.value)}
              />
            </div>
          )}
          {!single && !visible.length && (
            <Button
              variant="secondary"
              onClick={() => {
                filter(0)
                search('')
              }}
            >
              {en ? 'No results · Reset' : '无匹配 · 清空筛选'}
            </Button>
          )}
          <div className={single ? 'mb-single' : 'mb-library'}>
            {(single ? [single] : visible).map((id) => (
              <Device key={id} start={id} />
            ))}
          </div>
        </>
      )}
    </article>
  )
}
