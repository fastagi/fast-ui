import { FileSearch, FlaskConical, GitPullRequest, Rocket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ToolCallCard, ToolCallGroup, type ToolCallStatus } from '@/components/affectui/tool-call-card-clean'
import { defineOriginal } from '../originals'

const steps = [
  { name: 'search_code', icon: <FileSearch />, running: '正在查找登录相关代码', done: '找到 3 个相关文件', args: { query: 'login button', path: 'src' }, result: { files: ['login-page.tsx', 'login-form.tsx', 'login.css'] } },
  { name: 'run_tests', icon: <FlaskConical />, running: '正在运行登录测试', done: '18 项测试全部通过', args: { suite: 'login' }, result: { passed: 18, failed: 0 } },
  { name: 'open_pull_request', icon: <GitPullRequest />, running: '正在提交审查', done: '已提交审查', args: { branch: 'agent/fix-login', draft: false }, result: { number: 128, state: 'open' } },
]

function Demo() {
  const [tests, setTests] = useState<ToolCallStatus>('running')
  const [deploy, setDeploy] = useState<ToolCallStatus>('error')
  // How many steps of the group have finished
  const [finished, setFinished] = useState(0)

  useEffect(() => {
    if (tests !== 'running') return
    const id = setTimeout(() => setTests('success'), 9000)
    return () => clearTimeout(id)
  }, [tests])

  useEffect(() => {
    if (deploy !== 'running') return
    const id = setTimeout(() => setDeploy('success'), 2600)
    return () => clearTimeout(id)
  }, [deploy])

  useEffect(() => {
    if (finished >= steps.length) return
    const id = setTimeout(() => setFinished((n) => n + 1), 2400)
    return () => clearTimeout(id)
  }, [finished])

  return (
    <div className="grid w-[480px] max-w-full gap-3">
      <ToolCallCard
        name="run_tests"
        icon={<FlaskConical />}
        status={tests}
        summary={tests === 'running' ? '正在运行全部测试' : '246 项测试全部通过'}
        args={{ suite: 'all', parallel: 4 }}
        result={tests === 'success' ? { passed: 246, failed: 0, skipped: 2 } : undefined}
      />
      <ToolCallCard
        name="read_file"
        status="success"
        summary="读取了部署配置"
        duration={320}
        args={{ path: 'deploy/preview.json' }}
        result={{
          environment: 'preview',
          region: 'east',
          replicas: 2,
          healthCheck: { path: '/health', timeout: 10, retries: 3 },
          steps: ['install', 'build', 'migrate', 'release'],
          notify: ['reviewer', 'owner'],
          rollback: { enabled: true, keep: 5 },
        }}
      />
      <ToolCallCard
        name="deploy_preview"
        icon={<Rocket />}
        status={deploy}
        defaultOpen
        summary={deploy === 'running' ? '正在重新部署预览' : deploy === 'success' ? '预览已更新' : '部署预览环境'}
        args={{ environment: 'preview', branch: 'agent/fix-login' }}
        result={deploy === 'success' ? { url: 'https://preview.example.com/task-128', ready: true } : undefined}
        error="健康检查超时：服务在 30 秒内没有响应。"
        onRetry={() => setDeploy('running')}
      />
      <ToolCallGroup label={`调用了 ${Math.min(finished + 1, steps.length)} 个工具`} runningLabel="正在调用工具…" defaultOpen>
        {steps.slice(0, finished + 1).map((step, i) => (
          <ToolCallCard
            key={step.name}
            name={step.name}
            icon={step.icon}
            status={i < finished ? 'success' : 'running'}
            summary={i < finished ? step.done : step.running}
            args={step.args}
            result={i < finished ? step.result : undefined}
          />
        ))}
      </ToolCallGroup>
    </div>
  )
}

export default defineOriginal({
  slug: 'tool-call-card',
  name: 'ToolCallCard',
  title: '工具调用卡片',
  summary: '用一行显示智能体调用了什么工具、进度和耗时，展开能看到参数、结果和报错。',
  render: () => <Demo />,
  code: `import { useEffect, useState } from 'react'
import { ToolCallCard, ToolCallGroup, type ToolCallStatus } from '@/components/affectui/tool-call-card-clean'

export function Example() {
  const [deploy, setDeploy] = useState<ToolCallStatus>('error')

  useEffect(() => {
    if (deploy !== 'running') return
    const id = setTimeout(() => setDeploy('success'), 2600)
    return () => clearTimeout(id)
  }, [deploy])

  return (
    <div style={{ width: 480, maxWidth: '100%' }}>
      <ToolCallGroup label="调用了 2 个工具" runningLabel="正在调用工具…" defaultOpen>
        <ToolCallCard
          name="run_tests"
          status="success"
          summary="246 项测试全部通过"
          duration={8400}
          args={{ suite: 'all' }}
          result={{ passed: 246, failed: 0 }}
        />
        <ToolCallCard
          name="deploy_preview"
          status={deploy}
          defaultOpen
          summary="部署预览环境"
          args={{ environment: 'preview' }}
          result={deploy === 'success' ? { ready: true } : undefined}
          error="健康检查超时：服务在 30 秒内没有响应。"
          onRetry={() => setDeploy('running')}
        />
      </ToolCallGroup>
    </div>
  )
}`,
})
