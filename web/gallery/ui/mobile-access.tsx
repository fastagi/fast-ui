import { useState } from 'react'
import { AgentSprite } from '@/components/fastui/agent-sprite'
import { Input } from '@/components/fastui/field'
import { Button } from '@/components/fastui/button'
import { Check, LockKeyhole } from 'lucide-react'
import { Choices, Slide, Toggle, type Props } from './mobile-parts'

export const roles = ['drift', 'spark', 'mint', 'bloom'] as const
export function Access({ s, t, en, go, screen, patch }: Props) {
  const [step, next] = useState(0),
    [code, type] = useState(''),
    [email, edit] = useState('demo@example.com')
  const [opened, expand] = useState(false)
  const titles = en ? ['Developer', 'Analyst', 'Auditor', 'Designer'] : ['开发助手', '分析助手', '审查助手', '设计助手']
  const skills = en
    ? ['Build and preview a change', 'Sort feedback into themes', 'Check app permissions', 'Review interface details']
    : ['实现需求并预览变更', '归类反馈，提炼主要问题', '检查已连接应用的权限', '复核界面与交互细节']
  const apps = ['GitHub', 'Notion', 'Linear', 'Calendar']
  const avatar = (
    <Slide label={t('切换角色', 'Switch role')} move={(d) => patch({ role: (s.role + d + 4) % 4 })}>
      <div className="mx-hero" key={s.role}>
        <AgentSprite kind={roles[s.role]} size={104} animated />
        <h4>{titles[s.role]}</h4>
        <small>{skills[s.role]}</small>
      </div>
    </Slide>
  )
  const finish = () => {
    patch({ logged: true, nickname: s.nickname.trim() || 'Alex' })
    go('team')
  }
  return (
    <div className="mx-stack">
      {screen === 'create' && (
        <>
          {avatar}
          <Choices value={s.role} items={titles} onChange={(role) => patch({ role })} />
          <Input
            aria-label={t('助手名字', 'Agent name')}
            placeholder={titles[s.role]}
            value={s.name}
            maxLength={20}
            onChange={(e) => patch({ name: e.target.value })}
          />
          <Button
            onClick={() => {
              patch({ created: true, name: s.name.trim() || titles[s.role] })
              go('connect')
            }}
          >
            {t('创建并连接', 'Create and connect')}
          </Button>
        </>
      )}
      {screen === 'launch' && (
        <button className="mx-launch" onClick={() => go('welcome')}>
          <AgentSprite kind="drift" size={124} animated />
          <h4>FastUI</h4>
          <small>{t('轻触开始', 'Tap to begin')} →</small>
        </button>
      )}
      {screen === 'welcome' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind="drift" size={86} />
            <h4>{t('欢迎使用 FastUI', 'Welcome to FastUI')}</h4>
            <p>{t('模拟登录，无需真实资料。', 'Demo only. Use sample details.')}</p>
          </div>
          {step === 0 ? (
            <>
              {['Apple', 'Google'].map((n) => (
                <Button variant="secondary" key={n} onClick={() => next(3)}>
                  {n} · {t('模拟登录', 'Demo sign in')}
                </Button>
              ))}
              <Button onClick={() => next(1)}>{t('使用邮箱', 'Use email')}</Button>
            </>
          ) : (
            <form
              className="mb-card"
              key={step}
              onSubmit={(e) => {
                e.preventDefault()
                if (step === 1) next(2)
                if (step === 2 && code === '314159') next(3)
                if (step === 3 && s.nickname.trim()) finish()
              }}
            >
              {step === 1 ? (
                <Input
                  type="email"
                  autoComplete="off"
                  aria-label="Email"
                  required
                  value={email}
                  onChange={(e) => edit(e.target.value)}
                />
              ) : step === 2 ? (
                <>
                  <small>{t('演示验证码', 'Demo code')} · 314159</small>
                  <Input
                    aria-label={t('验证码', 'Code')}
                    inputMode="numeric"
                    required
                    maxLength={6}
                    value={code}
                    onChange={(e) => type(e.target.value.replace(/\D/g, ''))}
                  />
                  {code.length === 6 && code !== '314159' && <p role="alert">{t('验证码错误', 'Invalid code')}</p>}
                </>
              ) : (
                <Input
                  aria-label={t('昵称', 'Name')}
                  required
                  placeholder={t('昵称', 'Display name')}
                  value={s.nickname}
                  maxLength={20}
                  onChange={(e) => patch({ nickname: e.target.value })}
                />
              )}
              <Button type="submit" disabled={(step === 2 && code.length !== 6) || (step === 3 && !s.nickname.trim())}>
                {step === 3 ? t('进入工作区', 'Enter workspace') : t('继续', 'Continue')}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  next(0)
                  type('')
                }}
              >
                {t('重新选择', 'Start over')}
              </Button>
            </form>
          )}
        </>
      )}
      {screen === 'pro' && (
        <>
          <div className="mb-between">
            <b>FastUI / Studio</b>
            <LockKeyhole size={16} />
          </div>
          <div className="mx-deck">{avatar}</div>
          <p>
            {t('模拟进阶方案，体验更多任务和更高额度。', 'Explore a simulated plan for more tasks and higher limits.')}
          </p>
          <Button onClick={() => go('upgrade')}>{t('比较方案', 'Compare plans')}</Button>
          <Button variant="ghost" onClick={() => go('answer')}>
            {t('暂不升级', 'Not now')}
          </Button>
        </>
      )}
      {screen === 'upgrade' && (
        <>
          <div className="mx-hero">
            <div className="mx-trio">
              <AgentSprite kind="pixel" size={48} />
              <AgentSprite kind="spark" size={86} />
              <AgentSprite kind="drift" size={48} />
            </div>
            <h4>{t('选择演示方案', 'Demo plan')}</h4>
            <p>{t('仅模拟升级，FastUI 免费使用。', 'No charge. FastUI remains free.')}</p>
          </div>
          <div
            className="mb-card mx-sheet"
            onPointerDown={(e) => {
              e.currentTarget.dataset.y = String(e.clientY)
            }}
            onPointerUp={(e) => {
              const dy = e.clientY - Number(e.currentTarget.dataset.y)
              if (Math.abs(dy) > 36) expand(dy < 0)
            }}
          >
            <button className="mb-setting" aria-expanded={opened} onClick={() => expand(!opened)}>
              {t('方案权益', 'Benefits')} {opened ? '−' : '＋'}
            </button>
            {opened && <p>{t('更多消息 · 智能体协作 · 文件导出', 'More messages · Collaboration · Export')}</p>}
            <Choices
              items={en ? ['Monthly', 'Yearly'] : ['按月', '按年']}
              value={s.plan}
              onChange={(plan) => patch({ plan })}
            />
            {s.plan === 1 && <small>{t('相当于每月 $8，按年结算', 'Equivalent to $8 a month, billed annually')}</small>}
            <h4>{s.plan ? '$96 / yr' : '$12 / mo'}</h4>
            {step === 1 ? (
              <>
                <Button
                  onClick={() => {
                    patch({ paid: true })
                    go('answer')
                  }}
                >
                  {t('确认模拟升级', 'Confirm demo upgrade')}
                </Button>
                <Button variant="ghost" onClick={() => next(0)}>
                  {t('取消', 'Cancel')}
                </Button>
              </>
            ) : (
              <Button onClick={() => next(1)}>{t('试用此方案', 'Try plan')}</Button>
            )}
          </div>
        </>
      )}
      {screen === 'connect' && (
        <>
          <div className="mx-hero">
            <AgentSprite kind={roles[s.role]} size={72} />
            <div className="mx-dots" aria-hidden>
              {apps.map((a) => (
                <i key={a} data-on={s.connected.includes(a)} />
              ))}
            </div>
            <h4>{s.name || t('连接工作区', 'Connect workspace')}</h4>
            <small>{t('仅读取示例数据，不访问外部账户。', 'Sample data only. No account access.')}</small>
          </div>
          {apps.map((app) => (
            <Toggle
              key={app}
              label={app}
              on={s.connected.includes(app)}
              change={() =>
                patch({
                  connected: s.connected.includes(app) ? s.connected.filter((x) => x !== app) : [...s.connected, app],
                })
              }
            />
          ))}
          <Button icon={<Check size={16} />} disabled={!s.connected.length} onClick={() => go('chat')}>
            {t('完成连接', 'Connect')} · {s.connected.length}
          </Button>
        </>
      )}
    </div>
  )
}
