import { AsyncAction, BookmarkAction } from '@/components/fastui/interaction'
import { MotionMenu, PagePanels } from '@/components/fastui/motion-navigation'
import { MotionIcon } from '@/components/fastui/motion-icons'
import { OrbMark, UploadProgress, VoiceWave } from '@/components/fastui/motion-signals'
import { copyText } from '@/components/fastui/motion'
import { NumberTicker } from '@/components/fastui/number-ticker'
import { beginSwipe, projectedTravel } from '@/components/fastui/swipe'
import { useEffect, useState, useRef, useId } from 'react'
import { Reveal } from './mobile-motion'
import { Button } from '@/components/fastui/button'
import { AgentSprite } from '@/components/fastui/agent-sprite'
import { Input } from '@/components/fastui/field'
import { Choices, Slide, Toggle, Stream, type Props } from './mobile-parts'
import { Folder, FileImage, FileAudio, FileText, Check, Pin, ArrowUp, Trash2 } from 'lucide-react'

function Artwork({ id }: { id: number }) {
  return (
    <div
      className="mx-art"
      data-style={id % 4}
      style={{ '--mx-hue': ((id * 59 + 26) % 360) + 'deg' } as React.CSSProperties}
    >
      <i />
      <i />
      <i />
    </div>
  )
}
function History({ s, patch, go, t }: Props) {
  const [q, set] = useState(''),
    [pinned, pin] = useState<number[]>([0]),
    [removed, remove] = useState<number[]>([]),
    [checked, check] = useState<number[]>([]),
    [multi, toggle] = useState(false)
  const [action, show] = useState(-1)
  const rows = [
    t('结算页可用性研究', 'Checkout study'),
    t('发布说明', 'Release notes'),
    t('图标尺寸规范', 'Icon sizing'),
    t('访谈记录', 'Interview notes'),
    ...s.messages,
  ]
  const start = useRef<ReturnType<typeof beginSwipe> | null>(null)
  const swiped = useRef(false)
  const list = rows
    .map((text, j) => ({ text, j }))
    .filter(({ text, j }) => !removed.includes(j) && text.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(pinned.includes(b.j)) - Number(pinned.includes(a.j)))
  return (
    <div className="mx-stack">
      <Input
        placeholder={t('搜索对话', 'Search chats')}
        aria-label={t('搜索对话', 'Search chats')}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <button
        className="mb-setting"
        onClick={() => {
          toggle(!multi)
          check([])
        }}
      >
        {multi ? t('取消多选', 'Cancel selection') : t('多选', 'Select chats')}
        <small>{list.length}</small>
      </button>
      {list.map(({ text, j }) => (
        <div key={j} className="mx-history">
          <div className="mb-between">
            <button
              className="mb-setting"
              style={{ touchAction: 'pan-y' }}
              onPointerDown={(e) => {
                if (e.button !== 0 || !e.isPrimary) return
                swiped.current = false
                start.current = beginSwipe(e)
                e.currentTarget.setPointerCapture?.(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (start.current?.sample(e)) swiped.current = true
              }}
              onPointerCancel={() => {
                start.current = null
                swiped.current = true
              }}
              onPointerUp={(e) => {
                const gesture = start.current
                if (!gesture || gesture.id !== e.pointerId) return
                const movement = gesture.sample(e)
                start.current = null
                if (!movement) return
                swiped.current = true
                const distance = projectedTravel(movement)
                if (Math.abs(distance) > 36) show(distance < 0 ? j : -1)
              }}
              onClick={(e) => {
                if (e.detail && swiped.current) return
                if (multi) check(checked.includes(j) ? checked.filter((k) => k !== j) : [...checked, j])
                else {
                  patch({ request: text })
                  go('answer')
                }
              }}
            >
              {pinned.includes(j) && <Pin size={14} />}
              <span>
                {text}
                <small>
                  {j === 0
                    ? t('减少确认步骤 · 今天', 'Fewer confirmations · Today')
                    : j === 1
                      ? t('版本更新 · 昨天', 'Release · Yesterday')
                      : j === 2
                        ? t('尺寸和边距 · 周一', 'Spacing · Mon')
                        : t('项目笔记', 'Project note')}
                </small>
              </span>
              {checked.includes(j) && <Check size={16} />}
            </button>
            <button aria-label={t('更多操作', 'Actions') + ' ' + (j + 1)} onClick={() => show(action === j ? -1 : j)}>
              •••
            </button>
          </div>
          {action === j && (
            <div className="mb-actions">
              <Button
                variant="secondary"
                onClick={() => {
                  pin(pinned.includes(j) ? pinned.filter((k) => k !== j) : [...pinned, j])
                  show(-1)
                }}
              >
                {pinned.includes(j) ? t('取消置顶', 'Unpin') : t('置顶', 'Pin')}
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  remove([...removed, j])
                  show(-1)
                }}
              >
                {t('删除', 'Delete')}
              </Button>
            </div>
          )}
        </div>
      ))}
      {!list.length && <p>{t('没有匹配的对话', 'No matching conversations')}</p>}
      {multi && (
        <Button
          variant="danger"
          disabled={!checked.length}
          icon={<Trash2 size={15} />}
          onClick={() => {
            remove([...removed, ...checked])
            check([])
            toggle(false)
          }}
        >
          {t('删除所选', 'Delete selected')} · {checked.length}
        </Button>
      )}
    </div>
  )
}
function VoicePreview({ voice, t }: { voice: number; t: Props['t'] }) {
  const [playing, toggle] = useState(false)
  const [position, seek] = useState(0)
  useEffect(() => {
    if (!playing) return
    if (position >= 60) {
      toggle(false)
      return
    }
    const timer = setTimeout(() => seek((n) => Math.min(60, n + 1)), 100)
    return () => clearTimeout(timer)
  }, [position, playing])
  return (
    <VoiceWave
      label={t('语音模拟进度', 'Simulated voice progress')}
      time={'0:0' + Math.floor(position / 10)}
      samples={Array.from(
        { length: 29 },
        (_, i) => 0.12 + 0.78 * Math.abs(Math.sin(i * 0.72 + voice) * Math.cos(i * 0.28 - voice)),
      )}
      progress={position / 60}
      playing={playing}
      toggleLabel={playing ? t('暂停波形', 'Pause waveform') : t('模拟播放', 'Play simulation')}
      onToggle={() => {
        if (position === 60) seek(0)
        toggle(!playing)
      }}
      onSeek={(n) => seek(Math.round(n * 60))}
    />
  )
}

export function Studio(p: Props) {
  const { screen, s, patch, t, en, go, flow } = p
  const [tab, set] = useState(0),
    [filterText, setFilterText] = useState(''),
    [sort, reverse] = useState(false)
  const panelId = useId()
  const [lastTab, from] = useState(-1)
  const [transfer, upload] = useState<number | null>(null)
  const [cancelled, cancel] = useState(false)
  const importing = transfer !== null
  useEffect(() => {
    if (transfer === null) return
    if (transfer >= 100) {
      patch({ imported: true, files: [...new Set([...s.files, 'Notes.md'])] })
      upload(null)
      return
    }
    const timer = setTimeout(() => upload((n) => (n === null ? null : Math.min(100, n + 10))), 140)
    return () => clearTimeout(timer)
  }, [transfer, s.files])
  const q = screen === 'answer' ? s.compose : filterText
  const write = (value: string) => (screen === 'answer' ? patch({ compose: value }) : setFilterText(value))
  const [expanded, expand] = useState(-1)
  const [phase, advance] = useState(0)
  const voices = en ? ['Mist', 'Echo', 'Tide'] : ['薄雾', '回声', '潮汐']
  const topics = en ? ['Poster', 'Dunes', 'Orbit', 'Bloom'] : ['海报', '沙丘', '轨道', '花野']
  const attachments = en ? ['Photo', 'Document', 'Audio'] : ['照片', '文档', '录音']
  const study = t('如何减少结算步骤？', 'How can checkout take fewer steps?')
  const sources = [t('访谈整理 · 第 3 页', 'Interviews · p.3'), t('可用性测试 · 02:15', 'Usability test · 02:15')]
  const result = t(
    '将地址与支付放在同一页，保留返回修改入口。',
    'Group address and payment on one page. Keep an edit action visible.',
  )
  const imageId = s.style + 4 * s.image + 16 * s.version
  const voiceText = t('请把今天的进展整理成一份简报。', 'Please summarize the progress today.')
  const voiceReply = t('已完成四项任务，还剩一项授权。', 'Four tasks finished. One request is pending.')
  const gated = flow === 'paywall' && !s.paid
  const choices = en ? ['Notes', 'Images'] : ['笔记', '图片']
  const notes = [t('工作区指南', 'Workspace guide'), ...s.notes]
  const citation = s.files[0] || sources[0]
  const clip = citation.includes('mp3') || citation === attachments[2]
  const updateFile = (file: string) =>
    patch({ files: s.files.includes(file) ? s.files.filter((a) => a !== file) : [...s.files, file] })
  useEffect(() => {
    if (screen !== 'voice' || s.record !== 3) return
    const id = setTimeout(() => patch({ record: 4 }), 950)
    return () => clearTimeout(id)
  }, [screen, s.record])
  useEffect(() => {
    if (screen !== 'research' || !s.research || s.source) return
    const a = setTimeout(() => advance(1), 450),
      b = setTimeout(() => advance(2), 900)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [screen, s.research, s.source])
  if (screen === 'history') return <History {...p} />
  return (
    <div className="mx-stack">
      {screen === 'answer' && (
        <>
          <div key={s.messages.length} className="mb-user">
            {s.summary ? voiceText : s.request || study}
          </div>
          <div className="mb-speaker">
            <AgentSprite kind="spark" size={30} />
            FastUI
            {!gated && (
              <AsyncAction
                action="copy"
                key={'copy-' + s.request + s.messages.length}
                labels={
                  en
                    ? { idle: 'Copy answer', pending: 'Copying', done: 'Copied', retry: 'Retry' }
                    : { idle: '复制回答', pending: '复制中', done: '已复制', retry: '重试复制' }
                }
                run={() => copyText(s.summary ? voiceReply : result)}
              />
            )}
          </div>
          {gated ? (
            <>
              <div className="mf-limit-note">
                <strong>{t('结算体验研究', 'Checkout research')}</strong>
                <p>
                  {t(
                    '已整理 8 份访谈与 2 轮可用性测试。你的问题会保留，体验升级后继续生成。',
                    'Eight interviews and two studies are ready. Keep your question and resume after the demo upgrade.',
                  )}
                </p>
                <div>
                  <FileText size={15} /> Interviews.pdf <small> · 3 / 8</small>
                </div>
              </div>
              <div className="mb-card mf-quota">
                <small>FastUI · {t('本月消息额度', 'Monthly messages')}</small>
                <div className="mf-meter">
                  <i />
                </div>
                <b>{t('本月演示额度已用完', 'Demo quota reached')}</b>
                <p>{t('演示方案，不会产生费用。', 'Simulation only. No charges.')}</p>
                <Button onClick={() => go('pro')}>{t('查看方案', 'View plans')}</Button>
              </div>
            </>
          ) : (
            <>
              <Stream key={s.request + s.messages.length} text={s.summary ? voiceReply : result} />
              {s.files.map((f) => (
                <small key={f}>+ {f}</small>
              ))}
              <button
                className="mb-setting"
                aria-expanded={s.citation}
                onClick={() => patch({ citation: !s.citation })}
              >
                <FileText size={16} />
                {t('查看引用', 'View citation')} · {citation}
              </button>
              <Reveal open={s.citation}>
                <p>
                  {s.summary
                    ? voiceText
                    : clip
                      ? t(
                          '02:15 · 返回修改地址时，我之前填的内容都不见了。',
                          '02:15 · My changes disappeared after editing my address.',
                        )
                      : t(
                          '原文：第 3 页，6 位用户在返回修改地址时丢失了进度。',
                          'Excerpt: six people lost progress editing their address.',
                        )}
                </p>
              </Reveal>
              <div className="mx-wrap">
                {attachments.map((file) => (
                  <button key={file} aria-pressed={s.files.includes(file)} onClick={() => updateFile(file)}>
                    {file}
                  </button>
                ))}
              </div>
              <form
                className="mb-compose"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!q.trim()) return
                  patch({ request: q.trim(), messages: [...s.messages, q.trim()], citation: false, summary: false })
                  write('')
                }}
              >
                <input
                  value={q}
                  aria-label={t('提出问题', 'Ask a question')}
                  placeholder={t('提出问题', 'Ask a question')}
                  onChange={(e) => write(e.target.value)}
                />
                <button aria-label={t('发送问题', 'Send question')} disabled={!q.trim()}>
                  <MotionIcon name="send" width={16} height={16} />
                </button>
              </form>
              <Button
                disabled={flow === 'chat' && (!s.files.length || !s.messages.length || !s.citation)}
                onClick={() => {
                  patch({
                    mode: 0,
                    notes: [...s.notes, (s.request || study) + ' — ' + (s.summary ? voiceReply : result)],
                  })
                  go('folders')
                }}
              >
                {t('保存回答', 'Save answer')}
              </Button>
              <div className="mx-wrap">
                {(['images', 'voice', 'history', 'memory'] as const).map((id, j) => (
                  <button key={id} onClick={() => go(id)}>
                    {(en ? ['Draw', 'Voice', 'History', 'Memory'] : ['创作', '语音', '历史', '记忆'])[j]}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {screen === 'research' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="pixel" size={68} />
            <h4>{t('研究助手', 'Research desk')}</h4>
          </div>
          {!s.research ? (
            <>
              <p>{t('从一个问题开始，比较访谈与使用记录。', 'Compare interviews with usage notes.')}</p>
              {[
                study,
                t('哪些步骤最费时间？', 'Which step takes longest?'),
                t('用户为什么放弃支付？', 'Why do users leave checkout?'),
              ].map((question) => (
                <button className="mx-suggestion" key={question} onClick={() => patch({ request: question })}>
                  {question}
                  <ArrowUp size={14} />
                </button>
              ))}
              <Input
                aria-label={t('研究问题', 'Research question')}
                placeholder={study}
                value={s.request}
                onChange={(e) => patch({ request: e.target.value })}
              />
              <Button onClick={() => patch({ research: true, request: s.request || study })}>
                {t('开始研究', 'Start research')}
              </Button>
            </>
          ) : (
            <>
              <div className="mb-user">{s.request || study}</div>
              <div className="mf-reading">
                <div className="mb-between">
                  <b>{s.source ? t('来源已确认', 'Verified') : t('查阅资料', 'Reviewing sources')}</b>
                  <small>{s.source ? 2 : phase} / 2</small>
                </div>
                <div className="mf-meter">
                  <i style={{ transform: 'scaleX(' + (s.source ? 2 : phase) / 2 + ')' }} />
                </div>
              </div>
              {sources.map((source, j) => (
                <div key={j}>
                  <button
                    className="mb-setting"
                    aria-expanded={expanded === j}
                    onClick={() => expand(expanded === j ? -1 : j)}
                  >
                    {source}
                    <small>{phase > j || s.source ? '✓' : '…'}</small>
                  </button>
                  <Reveal open={expanded === j}>
                    <p>
                      {j
                        ? t('测试中平均耗时 84 秒。', 'Average time: 84 seconds.')
                        : t('6 人希望减少确认步骤。', 'Six people requested fewer steps.')}
                    </p>
                  </Reveal>
                </div>
              ))}
              {!s.source ? (
                <Button disabled={phase < 2} onClick={() => go('live')}>
                  {phase < 2 ? t('读取资料中…', 'Reading…') : t('确认受限来源', 'Confirm restricted source')}
                </Button>
              ) : (
                <>
                  <div className="mb-card">
                    <strong>{t('研究结论', 'Findings')}</strong>
                    <Stream text={result} />
                    <button onClick={() => expand(0)}>[1] {sources[0]}</button>
                    {s.question && <p>{s.question}</p>}
                  </div>
                  <Button
                    onClick={() => {
                      patch({ report: true, notes: [...s.notes, result] })
                      go('schedule')
                    }}
                  >
                    {t('归档并安排更新', 'File and schedule')}
                  </Button>
                </>
              )}
            </>
          )}
        </>
      )}
      {screen === 'voice' && (
        <>
          <Choices items={voices} value={s.voice} onChange={(voice) => patch({ voice })} />
          <div className="mf-voice-art" style={{ filter: 'hue-rotate(' + s.voice * 45 + 'deg)' }}>
            <OrbMark mode={s.record === 3 ? 'thinking' : s.record === 4 ? 'done' : 'idle'} />
          </div>
          {s.record !== 3 && <VoicePreview key={s.voice + '-' + s.record} voice={s.voice} t={t} />}
          <strong key={s.record} className="mf-fade" aria-live="polite">
            {
              (en
                ? ['Choose a voice', 'Simulate microphone access?', 'Listening…', 'Thinking…', 'Speaking']
                : ['选择声音', '模拟麦克风授权？', '聆听中…', '思考中…', '正在回答'])[s.record]
            }
          </strong>
          <div className="mf-voice-desc" key={'voice-' + s.voice}>
            {
              (en
                ? ['Clear and calm', 'Warm and measured', 'Light and lively']
                : ['清透 · 平静', '温和 · 舒缓', '轻盈 · 明快'])[s.voice]
            }
          </div>
          <p>{s.record >= 2 ? voiceText : t('本地演示，不使用麦克风。', 'Simulation only. No microphone access.')}</p>
          {s.record === 4 && <Stream text={voiceReply} />}
          <Button
            disabled={s.record === 3}
            onClick={() => {
              if (s.record === 4) {
                patch({ summary: true, record: 0 })
                go('answer')
              } else patch({ record: s.record + 1 })
            }}
          >
            {
              (en
                ? ['Start', 'Allow simulation', 'Finish speaking', 'Thinking…', 'End and view summary']
                : ['开始语音', '允许模拟', '说完了', '思考中…', '结束并查看摘要'])[s.record]
            }
          </Button>
          {s.record > 0 && (
            <Button variant="ghost" onClick={() => patch({ record: 0 })}>
              {t('取消', 'Cancel')}
            </Button>
          )}
        </>
      )}
      {screen === 'images' && (
        <>
          <h4>{t('选择风格', 'Choose a style')}</h4>
          <div className="mx-art-grid">
            {topics.map((name, j) => (
              <button key={name} aria-pressed={s.style === j} onClick={() => patch({ style: j })}>
                <Artwork id={j} />
                {name}
              </button>
            ))}
          </div>
          <Input
            placeholder={t('输入画面灵感', 'Describe a scene')}
            aria-label={t('画面灵感', 'Image prompt')}
            value={s.idea}
            onChange={(e) => patch({ idea: e.target.value })}
          />
          <Button
            onClick={() => {
              patch({ idea: s.idea || topics[s.style], image: 0, version: 0 })
              go('results')
            }}
          >
            {t('生成示例', 'Generate preview')}
          </Button>
          <Button variant="ghost" onClick={() => go('folders')}>
            {t('查看收藏', 'Saved items')}
          </Button>
        </>
      )}
      {screen === 'results' && (
        <>
          <h4>{t('选择一张保留', 'Pick a favorite')}</h4>
          <Slide
            neighbor={(dir) => <Artwork id={s.style + 4 * ((s.image + dir + 4) % 4) + 16 * s.version} />}
            label={t('切换图片', 'Change artwork')}
            move={(d) => patch({ image: (s.image + d + 4) % 4 })}
          >
            <div key={imageId}>
              <Artwork id={imageId} />
            </div>
          </Slide>
          <div className="mb-between">
            <b>{s.idea || topics[s.style]}</b>
            <small>
              {s.image + 1} / 4 · V{s.version + 1}
            </small>
          </div>
          <div className="mx-film">
            {[0, 1, 2, 3].map((image) => (
              <button
                key={image}
                aria-label={t('图片', 'Image') + ' ' + (image + 1)}
                aria-pressed={s.image === image}
                onClick={() => patch({ image })}
              >
                <Artwork id={s.style + image * 4 + 16 * s.version} />
              </button>
            ))}
          </div>
          <Button variant="secondary" onClick={() => patch({ version: s.version + 1 })}>
            {t('生成相似款', 'Remix')}
          </Button>
          <BookmarkAction
            label={
              s.saved.includes(imageId) ? t('取消收藏', 'Remove from saved') : t('收藏到灵感', 'Save to inspiration')
            }
            saved={s.saved.includes(imageId)}
            disabled={flow === 'image' && !s.version}
            onChange={(saved) => {
              if (!saved) {
                patch({ saved: s.saved.filter((id) => id !== imageId) })
                return
              }
              patch({ mode: 1, saved: [...new Set([...s.saved, imageId])] })
              go('folders')
            }}
          />
          <Button variant="ghost" onClick={() => go('images')}>
            {t('调整提示词', 'Edit prompt')}
          </Button>
        </>
      )}
      {screen === 'folders' && (
        <>
          <div className="mx-folders">
            {choices.map((item, mode) => (
              <button key={mode} aria-pressed={s.mode === mode} onClick={() => patch({ mode })}>
                <Folder size={40} strokeWidth={1.4} />
                <b>{item}</b>
                <small>
                  <NumberTicker value={mode ? s.saved.length : notes.length} />
                </small>
              </button>
            ))}
          </div>
          <Input
            type="search"
            aria-label={t('搜索收藏', 'Search saved')}
            value={q}
            onChange={(e) => write(e.target.value)}
            placeholder={t('搜索收藏', 'Search saved')}
          />
          <MotionMenu
            label={t('排序', 'Sort')}
            items={[
              { id: 'new', label: t('最新在前', 'Newest first') },
              { id: 'old', label: t('最早在前', 'Oldest first') },
            ]}
            value={sort ? 'old' : 'new'}
            onChange={(id) => reverse(id === 'old')}
          />
          {q &&
            !(s.mode === 0 ? notes : s.saved.map((id) => String(id + 1))).some((v) =>
              v.toLowerCase().includes(q.toLowerCase()),
            ) && <small>{t('没有匹配项', 'No matching results')}</small>}
          {s.mode === 0 ? (
            [...notes]
              .map((a, j) => ({ a, j }))
              .sort((a, b) => (sort ? a.j - b.j : b.j - a.j))
              .filter(({ a }) => a.toLowerCase().includes(q.toLowerCase()))
              .map(({ a, j }) => (
                <button
                  key={j}
                  className="mb-setting"
                  onClick={() => {
                    patch({ request: a })
                    go('answer')
                  }}
                >
                  {a}
                </button>
              ))
          ) : (
            <div className="mx-art-grid">
              {[...s.saved]
                .sort((a, b) =>
                  sort ? s.saved.indexOf(a) - s.saved.indexOf(b) : s.saved.indexOf(b) - s.saved.indexOf(a),
                )
                .filter((id) => String(id + 1).includes(q))
                .map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      patch({ image: Math.floor(id / 4) % 4, version: Math.floor(id / 16), style: id % 4 })
                      go('results')
                    }}
                  >
                    <Artwork id={id} />#{id + 1}
                  </button>
                ))}
            </div>
          )}
          {s.mode === 1 && !s.saved.length && (
            <Button onClick={() => go('images')}>{t('创作第一张', 'Create artwork')}</Button>
          )}
        </>
      )}
      {screen === 'project' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="puff" size={64} />
            <h4>{t('结算体验优化', 'Checkout study')}</h4>
          </div>
          <small>
            <NumberTicker value={s.files.length} /> {t('份资料已加入上下文', 'sources selected')}
          </small>
          <Choices
            items={[t('资料', 'Sources'), t('对话', 'Chats')]}
            value={tab}
            onChange={(index) => {
              if (index !== tab) {
                from(tab)
                set(index)
              }
            }}
          />
          <PagePanels
            id={panelId}
            current={tab}
            from={lastTab}
            pages={[
              {
                id: 'sources',
                content: (
                  <div className="mf-sources">
                    {['Interviews.pdf', 'Session.mp3', 'Checkout.png', ...(s.imported ? ['Notes.md'] : [])].map((f) => (
                      <button
                        key={f}
                        className="mb-setting mf-file"
                        aria-pressed={s.files.includes(f)}
                        onClick={() => updateFile(f)}
                      >
                        <span className="mf-thumbnail" data-type={f.split('.').pop()}>
                          {f.endsWith('.png') ? (
                            <FileImage size={20} />
                          ) : f.endsWith('.mp3') ? (
                            <FileAudio size={20} />
                          ) : (
                            <FileText size={20} />
                          )}
                        </span>
                        {f}
                        <span key={String(s.files.includes(f))} className="mf-file-mark">
                          {s.files.includes(f) ? <Check size={15} /> : '＋'}
                        </span>
                      </button>
                    ))}
                    {!s.imported && (
                      <UploadProgress
                        name="Notes.md"
                        state={importing ? 'sending' : cancelled ? 'cancelled' : 'ready'}
                        progress={transfer ?? 0}
                        labels={
                          en
                            ? {
                                ready: 'Simulated import',
                                sending: 'Importing',
                                cancelled: 'Cancelled',
                                complete: 'Added',
                                failed: 'Failed',
                                start: 'Import sample',
                                cancel: 'Cancel import',
                                retry: 'Retry import',
                              }
                            : {
                                ready: '模拟导入资料',
                                sending: '正在导入',
                                cancelled: '已取消',
                                complete: '已加入',
                                failed: '导入失败',
                                start: '导入示例资料',
                                cancel: '取消导入',
                                retry: '重新导入',
                              }
                        }
                        onStart={() => {
                          cancel(false)
                          upload(0)
                        }}
                        onCancel={() => {
                          cancel(true)
                          upload(null)
                        }}
                      />
                    )}
                  </div>
                ),
              },
              {
                id: 'chats',
                content: (
                  <div className="mf-chats">
                    <small>{t('最近对话', 'Recent chats')}</small>
                    {Array.from(new Set([...s.messages].reverse().concat(study)))
                      .slice(0, 3)
                      .map((text) => (
                        <button
                          key={text}
                          className="mb-setting"
                          onClick={() => {
                            patch({ request: text, summary: false })
                            go('answer')
                          }}
                        >
                          <span>{text}</span>
                        </button>
                      ))}
                    <Button variant="ghost" onClick={() => go('history')}>
                      {t('查看全部对话', 'Chat history')}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
          {tab === 1 && importing && (
            <small role="status">
              {t('资料导入中', 'Importing')} · {transfer}%
            </small>
          )}
          <Button disabled={importing || (flow === 'chat' && !s.files.length)} onClick={() => go('answer')}>
            {t('新建对话', 'Start chat')}
          </Button>
        </>
      )}
      {screen === 'memory' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="bloom" size={84} />
            <h4>{t('记住你的偏好', 'Your memory')}</h4>
          </div>
          <div className="mb-card">
            {s.memory ? (
              <>
                <b>{t('常用偏好', 'Preferences')}</b>
                <Stream
                  text={t('使用中文，先给结论，周一汇总项目。', 'Chinese replies, conclusions first, Monday updates.')}
                />
              </>
            ) : (
              t('记忆已关闭', 'Memory disabled')
            )}
          </div>
          <Toggle label={t('允许记忆', 'Use memory')} on={s.memory} change={() => patch({ memory: !s.memory })} />
          <Button onClick={() => go('preferences')}>{t('管理偏好', 'Manage settings')}</Button>
        </>
      )}
      {screen === 'preferences' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="jelly" size={65} />
            <h4>{s.nickname || 'FastUI'}</h4>
          </div>
          <b>{t('强调色', 'Accent')}</b>
          <Choices
            items={en ? ['Default', 'Iris', 'Teal'] : ['默认', '鸢尾', '松绿']}
            value={s.accent}
            onChange={(accent) => patch({ accent })}
          />
          <Toggle label={t('记忆', 'Memory')} on={s.memory} change={() => patch({ memory: !s.memory })} />
          <Button variant="secondary" onClick={() => go('memory')}>
            {t('查看已记住的内容', 'Review memory')}
          </Button>
          <Button onClick={() => go('answer')}>{t('开始对话', 'Start chat')}</Button>
        </>
      )}
    </div>
  )
}
