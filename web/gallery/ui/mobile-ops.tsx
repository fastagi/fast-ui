import { MetricScrubber, SwipeArchive } from '@/components/fastui/interaction'
import { CardDeck } from '@/components/fastui/motion-gestures'
import { NumberTicker } from '@/components/fastui/number-ticker'
import { Slider } from '@/components/fastui/slider'
import { useSmoothHeight, Roll } from '@/components/fastui/motion'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { AgentSprite } from '@/components/fastui/agent-sprite'
import { Input } from '@/components/fastui/field'
import { Progress } from '@/components/fastui/progress'
import { StatusBadge } from '@/components/fastui/status'
import { Choices, Slide, Toggle, type Props } from './mobile-parts'

function Bars({ values, unit, label }: { values: number[]; unit: string; label: string }) {
  return (
    <MetricScrubber
      label={label}
      unit={' ' + unit}
      points={values.map((value, i) => ({ label: String(i + 1).padStart(2, '0'), value }))}
    />
  )
}
function Calendar({ s, t, en, go }: Props) {
  const [mode, set] = useState(2),
    [day, pick] = useState(12),
    [month, shift] = useState(0)
  const days = new Date(2027, month + 1, 0).getDate(),
    first = new Date(2027, month, 1).getDay()
  const change = (n: number) => {
    shift(n)
    pick(Math.min(day, new Date(2027, n + 1, 0).getDate()))
  }
  const range = Array.from({ length: days }, (_, k) => k + 1).filter((d) =>
    mode === 0 ? d === day : mode === 1 ? Math.floor((d - 1 + first) / 7) === Math.floor((day - 1 + first) / 7) : true,
  )
  return (
    <div className="mx-stack">
      <Choices items={en ? ['Day', 'Week', 'Month', 'Year'] : ['日', '周', '月', '年']} value={mode} onChange={set} />
      <Slide
        label={t('日期', 'Date')}
        move={(dir) =>
          mode < 2
            ? (() => {
                const date = new Date(2027, month, day + dir * (mode === 0 ? 1 : 7))
                shift((date.getFullYear() - 2027) * 12 + date.getMonth())
                pick(date.getDate())
              })()
            : change(month + dir * (mode === 3 ? 12 : 1))
        }
      >
        <b>
          {new Date(2027, month, day).toLocaleDateString(en ? 'en-US' : 'zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </b>
      </Slide>
      {mode === 3 ? (
        <div className="mx-months">
          {Array.from({ length: 12 }, (_, k) => (
            <button
              key={k}
              onClick={() => {
                change(Math.floor(month / 12) * 12 + k)
                set(2)
              }}
            >
              {k + 1}
              {t('月', '')}
            </button>
          ))}
        </div>
      ) : (
        mode > 0 && (
          <div className="mx-days">
            {(en ? 'SMTWTFS' : '日一二三四五六').split('').map((d, j) => (
              <small key={j}>{d}</small>
            ))}
            {range.map((d, k) => (
              <button
                key={d}
                style={{ gridColumn: k === 0 ? ((first + d - 1) % 7) + 1 : undefined }}
                aria-pressed={day === d}
                onClick={() => pick(d)}
              >
                {d}
              </button>
            ))}
          </div>
        )
      )}
      <strong>
        {day} · {t('当天日程', 'Agenda')}
      </strong>
      {s.weekly && new Date(2027, month, day).getDay() === 1 && (
        <button className="mb-setting" onClick={() => go('schedule')}>
          09:00 · {t('收集每周研究', 'Weekly research')}
        </button>
      )}
      {s.schedules
        .filter((a) => a.active)
        .map((a, j) => (
          <button key={j} className="mb-setting" onClick={() => go('schedule')}>
            {a.time} ·{' '}
            {a.name === 'Daily digest'
              ? t('每日摘要', a.name)
              : a.name === 'Code review'
                ? t('代码审查', a.name)
                : a.name}
          </button>
        ))}
      <p>{day % 2 ? t('14:30 · 设计评审', '14:30 · Design review') : t('11:00 · 每日站会', '11:00 · Standup')}</p>
      <Button variant="secondary" onClick={() => go('schedule')}>
        {t('管理日程', 'Manage schedules')}
      </Button>
    </div>
  )
}
export function Operations(p: Props) {
  const { screen, s, patch, t, en, go, flow } = p
  const [adding, add] = useState(false),
    [name, write] = useState(''),
    [time, setTime] = useState('10:00')
  const [period, choose] = useState(0)
  const [failedOnly, toggleFailures] = useState(false)
  const briefHeight = useSmoothHeight<HTMLDivElement>(s.briefAnswered)
  const [point, setPoint] = useState(screen === 'time' ? 1 : 2)
  const [location, locate] = useState(0)
  const failed = !s.repaired
  const daily = [8, 18, 14, 9, 24, 16, 30, 18, 28, 40, 30, 21, 35, 27, 42, 49, 32, 28, 48, 59, 38, 53, 61, 51]
  const scheduleName = (v: string) =>
    v === 'Daily digest' ? t('每日摘要', v) : v === 'Code review' ? t('代码审查', v) : v
  const task = t('收集每周研究', 'Weekly research')
  const liveLabels = en ? ['Index', 'Interview', 'Report'] : ['资料目录', '访谈记录', '研究报告']
  const metric = en ? ['Tasks', 'Hours', 'Tokens', 'Cost'] : ['任务', '节省工时', '用量', '费用']
  const amounts = [
    [18, 13, 9],
    [26, 18, 12],
    [4500, 3200, 2100],
    [12, 7, 5],
  ][s.series]
  const parts = s.permission === 1 ? [16, 4, 8] : [16, 24, 8]
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
  const backToHealth = () => go('health')
  if (screen === 'calendar') return <Calendar {...p} />
  return (
    <div className="mx-stack">
      {screen === 'brief' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="spark" size={72} />
            <h4>{t('欢迎回来', 'Welcome back')}</h4>
            <p>
              {t(
                s.briefAnswered ? '问题已回复，还剩一项授权。' : '离开期间完成了 4 项任务，还有一项授权和一个问题。',
                s.briefAnswered
                  ? 'Question resolved. One request remains.'
                  : '4 tasks done. One request and a question are waiting.',
              )}
            </p>
          </div>
          <div className="mx-summary-numbers">
            <span>
              <b>4</b>
              {t('已完成', 'Done')}
            </span>
            <span>
              <b>
                <Roll>{s.briefAnswered ? 0 : 1}</Roll>
              </b>
              {t('待回复', 'Questions')}
            </span>
            <span>
              <b>1</b>
              {t('待授权', 'Requests')}
            </span>
          </div>
          <div className="mb-card mf-brief" ref={briefHeight} data-answered={s.briefAnswered}>
            <b>{t('周报需要包含图表吗？', 'Include charts in the report?')}</b>
            {s.briefAnswered ? (
              <div className="mb-between mf-fade">
                <p role="status">{s.priority ? t('已加入图表', 'Charts included') : t('仅文字', 'Text only')}</p>
                <Button variant="ghost" size="sm" onClick={() => patch({ briefAnswered: false })}>
                  {t('撤销', 'Undo')}
                </Button>
              </div>
            ) : (
              <div className="mb-actions">
                {[false, true].map((priority, i) => (
                  <Button
                    key={i}
                    variant={i ? 'primary' : 'secondary'}
                    onClick={() => patch({ priority, briefAnswered: true })}
                  >
                    {i ? t('加入', 'Include') : t('不用', 'Skip')}
                  </Button>
                ))}
              </div>
            )}
          </div>
          <div className="mf-request">
            <AgentSprite kind="drift" size={32} />
            <span>
              <b>{t('结算页面', 'Checkout')}</b>
              <small>{t('等待安装依赖授权', 'Waiting for approval')}</small>
            </span>
            <small>09:36</small>
          </div>
          <Button onClick={() => go('team')}>{t('打开待办', 'Open inbox')}</Button>
          <Button variant="ghost" onClick={() => go('detail')}>
            {t('检查失败任务', 'Inspect failed run')}
          </Button>
        </>
      )}
      {screen === 'live' && (
        <>
          <StatusBadge tone={s.manual ? 'attention' : 'running'}>
            {s.manual ? t('你正在控制', 'Your control') : t('智能体浏览中', 'Agent browsing')}
          </StatusBadge>
          <div className="mb-card mx-web">
            <small className="mf-web-top">
              <i />
              workspace / {location + 1}
            </small>
            <CardDeck
              label={t('研究资料', 'Research sources')}
              previous={t('上一份资料', 'Previous source')}
              next={t('下一份资料', 'Next source')}
              index={location}
              onChange={locate}
              cards={liveLabels.map((name, index) => ({
                id: String(index),
                content: (
                  <>
                    <div className="mf-document" aria-hidden>
                      {[40, 66, 33, 81, 62, 90, 70, 100].map((h, j) => (
                        <i key={j} style={{ height: ((h + index * 16) % 91) + 9 + '%' }} />
                      ))}
                    </div>
                    <h4>{name}</h4>
                    <p>
                      {
                        [
                          t('产品可用性研究 · 3 篇', 'Usability study · 3 notes'),
                          t('8 位受访者中，6 位希望减少确认步骤。', '6 of 8 participants wanted fewer confirmations.'),
                          t('建议对只读任务放宽确认要求。', 'Consider fewer checks for read-only work.'),
                        ][index]
                      }
                    </p>
                  </>
                ),
              }))}
            />
            <Choices items={liveLabels} value={location} onChange={locate} />
          </div>
          <small>
            {s.manual
              ? t('选择一页并填写备注。', 'Choose a page and leave a note.')
              : t('正在查看', 'Viewing') + ' · ' + liveLabels[location]}
          </small>
          <Button variant="secondary" onClick={() => patch({ manual: !s.manual })}>
            {s.manual ? t('交还控制', 'Hand back') : t('接管操作', 'Take control')}
          </Button>
          {s.manual && (
            <>
              <Input
                aria-label={t('来源备注', 'Source note')}
                placeholder={t('添加来源备注', 'Add source note')}
                value={s.question}
                onChange={(e) => patch({ question: e.target.value })}
              />
              <Button
                onClick={() => {
                  patch({ manual: false, source: true, research: true })
                  go('research')
                }}
              >
                {t('确认来源并交还', 'Confirm and hand back')}
              </Button>
            </>
          )}
        </>
      )}
      {screen === 'schedule' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="mint" size={60} />
            <h4>{t('自动运行', 'Automations')}</h4>
            <p>
              {s.schedules.filter((a) => a.active).length + Number(s.weekly)} {t('项启用', 'active')}
            </p>
          </div>
          <Toggle on={s.weekly} label={task} change={() => patch({ weekly: !s.weekly })} />
          <small>{t('每周一 09:00', 'Mondays at 09:00')}</small>
          {s.schedules.map((a, j) => (
            <Toggle
              key={j}
              label={a.time + ' · ' + scheduleName(a.name)}
              on={a.active}
              change={() =>
                patch({ schedules: s.schedules.map((b, k) => (k === j ? { ...b, active: !b.active } : b)) })
              }
            />
          ))}
          {adding ? (
            <form
              className="mx-stack"
              onSubmit={(e) => {
                e.preventDefault()
                if (!time || !name.trim()) return
                patch({ schedules: [...s.schedules, { name: name.trim(), time, active: true }] })
                add(false)
                write('')
              }}
            >
              <Input
                required
                placeholder={t('任务名称', 'Task title')}
                aria-label={t('任务名称', 'Task title')}
                value={name}
                onChange={(e) => write(e.target.value)}
              />
              <Input
                aria-label={t('时间', 'Time')}
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <Button type="submit">{t('保存每日任务', 'Save daily task')}</Button>
            </form>
          ) : (
            <Button onClick={() => add(true)}>{t('新建定时任务', 'Add schedule')}</Button>
          )}
          <Button variant="ghost" onClick={() => go('calendar')}>
            {t('打开日历', 'Calendar')}
          </Button>
        </>
      )}
      {screen === 'runs' && (
        <>
          <small>{t('最近 24 小时', 'Last 24 hours')}</small>
          <h4 className="mx-count">
            {sum(daily)} <small>{t('次执行', 'runs')}</small>
          </h4>
          <Bars values={daily} label={t('小时', 'Hour')} unit={t('次执行', 'runs')} />
          <Choices
            items={[t('全部', 'All'), t('失败', 'Failed')]}
            value={Number(failedOnly)}
            onChange={(j) => toggleFailures(j === 1)}
          />
          {failedOnly && !failed ? (
            <p>{t('暂无失败记录', 'No failures')}</p>
          ) : (
            <button className="mb-card mb-task" onClick={() => go('detail')}>
              <b>RUN · 2048</b>
              {t('同步工作区', 'Sync workspace')}
              <StatusBadge tone={failed ? 'danger' : 'success'}>
                {failed ? t('权限不足 · 查看', 'Access denied · View') : t('重试成功', 'Retry successful')}
              </StatusBadge>
            </button>
          )}
          {!failedOnly &&
            [t('整理访谈', 'Index interviews'), t('发送周报', 'Weekly digest')].map((name, j) => (
              <SwipeArchive
                key={j}
                title={name}
                subtitle={'09:' + (28 - j * 5) + ' · ' + t('已完成', 'Done')}
                archived={s.archivedRuns.includes(j)}
                onChange={(archived) =>
                  patch({ archivedRuns: archived ? [...s.archivedRuns, j] : s.archivedRuns.filter((id) => id !== j) })
                }
                labels={{
                  reveal: t('归档操作', 'Archive actions') + ' · ' + name,
                  archive: t('归档', 'Archive'),
                  undo: t('撤销', 'Undo'),
                  archived: t('已归档', 'Archived') + ' · ' + name,
                }}
              />
            ))}
          <Button variant="secondary" onClick={() => go('health')}>
            {t('查看健康状态', 'Check health')}
          </Button>
        </>
      )}
      {screen === 'detail' && (
        <>
          <small>09:32 · Drift</small>
          <h4>{t('同步工作区', 'Sync workspace')}</h4>
          <div className="mf-failure" data-failed={failed}>
            <span>RUN 2048</span>
            <strong>{failed ? 'HTTP 403' : t('已恢复', 'Recovered')}</strong>
          </div>
          <div className="mx-lanes" aria-hidden>
            {[10, 20, 30, 40].map((width, j) => (
              <i
                key={j}
                data-error={j === 2 && failed}
                data-current={point === j}
                style={{ width: width + '%', marginLeft: j * (j + 1) * 5 + '%' }}
              />
            ))}
          </div>
          <Slider
            aria-label={t('执行步骤', 'Run step')}
            min={0}
            max={3}
            value={point}
            onChange={(e) => setPoint(+e.target.value)}
          />
          {(en
            ? ['Read config', 'Build index', 'Write files', 'Verify']
            : ['读取配置', '创建索引', '写入文件', '校验结果']
          ).map((line, j) => (
            <button className="mb-setting" aria-pressed={point === j} key={line} onClick={() => setPoint(j)}>
              {line}
              <small>{failed && j === 2 ? '403' : j > 2 && failed ? '—' : (j + 1) * 320 + ' ms'}</small>
            </button>
          ))}
          <p>
            {failed && point === 2
              ? t('写入被拒绝，请检查最近的权限变更。', 'Write denied. Review the latest permission change.')
              : t('当前步骤', 'Selected step') + ' ' + (point + 1)}
          </p>
          <Button onClick={() => go('incident')}>{t('查看变更', 'Inspect change')}</Button>
          <Button
            variant="secondary"
            disabled={!failed || flow === 'incident'}
            onClick={() => {
              patch({ repaired: true })
              go('runs')
            }}
          >
            {t('从失败处重试', 'Retry failed step')}
          </Button>
        </>
      )}
      {screen === 'health' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind={failed ? 'ember' : 'mint'} size={70} />
            <h4>{failed ? t('1 个异常', '1 incident') : t('运行正常', 'All healthy')}</h4>
          </div>
          {['Drift', 'Spark', 'Pixel'].map((a, j) => (
            <button
              key={a}
              className="mb-setting"
              aria-pressed={s.selected === j}
              onClick={() => patch({ selected: j })}
            >
              {a}
              <span className="mx-vitals" aria-hidden>
                {Array.from({ length: 24 }, (_, n) => (
                  <i key={n} data-bad={failed && j === 0 && (n === 8 || n === 9)} />
                ))}
              </span>
              <StatusBadge tone={j === 0 && failed ? 'danger' : 'success'}>
                {j === 0 && failed ? '92%' : '100%'}
              </StatusBadge>
            </button>
          ))}
          <Bars
            values={daily.map((_, j) => (s.selected === 0 && failed && (j === 8 || j === 9) ? 4 : 100))}
            label={t('小时', 'Hour')}
            unit="%"
          />
          <Button onClick={() => go('detail')}>{t('检查运行 2048', 'Inspect run 2048')}</Button>
        </>
      )}
      {screen === 'incident' && (
        <>
          <StatusBadge tone={failed ? 'danger' : 'success'}>
            {failed ? 'HTTP 403' : t('已恢复', 'Recovered')}
          </StatusBadge>
          <h4>{t('写入权限被撤销', 'Write permission revoked')}</h4>
          <div className="mx-incident" data-failed={failed}>
            <div className="mb-between">
              <b>{failed ? '8%' : '0%'}</b>
              <small>{t('请求失败率', 'Failed requests')}</small>
            </div>
            <svg viewBox="0 0 280 72" aria-hidden="true">
              <path
                pathLength="1"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                d={
                  failed
                    ? 'M2 66L30 66 40 63 48 66 97 66 110 64 126 67 140 65 146 42 152 46 167 20 180 22 197 8 214 18 235 12 249 16 267 6 278 9'
                    : 'M2 8L36 16 42 9 94 13 114 22 140 28 151 52 172 64 199 65 225 66 278 66'
                }
              />
            </svg>
            <small className="mb-between">
              <span>09:15</span>
              <span>09:30</span>
              <span>09:45</span>
            </small>
          </div>
          <div className="mb-card">
            <small>09:30 · policy.json</small>
            <code>
              − workspace: write
              <br />+ workspace: read
            </code>
            <small>09:32 · RUN 2048</small>
            <b>{t('同步中断', 'Sync interrupted')}</b>
          </div>
          {failed ? (
            <Button
              onClick={() => {
                patch({ rollback: true })
                go('approval')
              }}
            >
              {t('申请回退', 'Request rollback')}
            </Button>
          ) : (
            <Button onClick={backToHealth}>{t('复查健康状态', 'Check recovery')}</Button>
          )}
        </>
      )}
      {screen === 'usage' && (
        <>
          <Choices items={en ? ['Week', 'Month'] : ['本周', '本月']} value={period} onChange={choose} />
          <div className="mx-hero">
            <small>{t('累计用量', 'Usage')}</small>
            <h4 className="mx-count">
              <NumberTicker value={sum(period ? daily : daily.slice(-7))} locale={en ? 'en-US' : 'zh-CN'} />k{' '}
              <small>tokens</small>
            </h4>
            <Progress value={sum(period ? daily : daily.slice(-7))} max={period ? 1000 : 500} label="Tokens" />
          </div>
          <Bars values={period ? daily : daily.slice(-7)} label={t('天', 'Day')} unit="k" />
          <p>
            {t('按当前速度，月底预计使用', 'At this pace, month end is about')} {Math.round((sum(daily) * 31) / 24)}k
            tokens
          </p>
          <Button variant="secondary" onClick={() => go('insights')}>
            {t('团队洞察', 'Insights')}
          </Button>
        </>
      )}
      {screen === 'time' && (
        <>
          <h4>
            {t('任务耗时', 'Task duration')} · <Roll>{sum(parts)}</Roll> min
          </h4>
          <div className="mf-duration-caption">{t('执行、等待、检查', 'Execution, wait, review')}</div>
          <div className="mx-strip" data-time="">
            {parts.map((n, j) => (
              <button
                key={j}
                style={{ flex: n }}
                onClick={() => setPoint(j)}
                aria-pressed={point === j}
                aria-label={String(n) + ' min'}
              />
            ))}
          </div>
          {(en ? ['Execution', 'Waiting for you', 'Review'] : ['执行', '等待确认', '检查']).map((a, j) => (
            <button key={a} className="mb-setting" aria-pressed={j === point} onClick={() => setPoint(j)}>
              {a}
              <b>{parts[j]} min</b>
            </button>
          ))}
          <div className="mx-breakdown" aria-live="polite">
            <b>{Math.round((parts[point] / sum(parts)) * 100)}%</b>{' '}
            {
              (en
                ? ['Executing tasks', 'Waiting for approval', 'Checking output']
                : ['用于执行任务', '用于等待确认', '用于检查结果'])[point]
            }
          </div>
          <p>
            {s.permission === 1
              ? t('预计减少 20 分钟等待。', 'Projected wait reduced by 20 min.')
              : t('等待确认耗时最长。允许自动读取可减少等待。', 'Most time went to approvals. Auto-read can help.')}
          </p>
          <Button onClick={() => go('profile')}>{t('调整操作权限', 'Change permissions')}</Button>
        </>
      )}
      {screen === 'insights' && (
        <>
          <Slide label={t('指标', 'Metric')} move={(d) => patch({ series: (s.series + d + 4) % 4 })}>
            <h4>
              {metric[s.series]} · <Roll>{sum(amounts)}</Roll>
            </h4>
          </Slide>
          <Choices items={metric} value={s.series} onChange={(series) => patch({ series })} />
          <div className="mx-strip">
            {amounts.map((v, j) => (
              <i key={j} style={{ flex: v }} />
            ))}
          </div>
          {['Drift', 'Spark', 'Pixel'].map((a, j) => (
            <div key={a} className="mb-between">
              <AgentSprite kind={(['drift', 'spark', 'pixel'] as const)[j]} size={35} />
              {a}
              <small>{Math.round((amounts[j] / sum(amounts)) * 100)}%</small>
              <b>{amounts[j]}</b>
            </div>
          ))}
          <Button onClick={() => go('time')}>{t('分析等待时间', 'Inspect wait time')}</Button>
        </>
      )}
    </div>
  )
}
