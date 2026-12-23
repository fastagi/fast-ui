import { FileCode2 } from 'lucide-react'
import { ScrollArea } from '@/components/affectui/scroll-area-clean'
import { defineOriginal } from '../originals'

const steps = [
  '读取任务说明', '查找登录相关代码', '复现令牌过期的问题', '定位到会话刷新逻辑', '修改重试顺序', '补充过期令牌测试',
  '运行单元测试', '修正一处类型错误', '再次运行测试', '检查改动范围', '整理提交说明', '等待人工评审',
]
const files = ['auth/session.ts', 'auth/refresh.ts', 'api/client.ts', 'tests/session.test.ts', 'tests/refresh.test.ts', 'docs/login.md']
const log = [
  '10:02:11  build    开始构建预览版本 commit=8f21c04 branch=fix/login-retry',
  '10:02:14  install  依赖已从缓存恢复，用时 2.6 秒',
  '10:02:31  test     48 个测试全部通过，跳过 0 个，用时 16.8 秒',
  '10:02:40  bundle   主文件 184 KB，比上一次减少 3 KB',
  '10:02:52  upload   已上传 37 个文件到预览环境',
  '10:03:05  health   连续 3 次健康检查通过，平均响应 42 毫秒',
  '10:03:06  done     预览版本可以访问，等待评审人确认后发布',
]

function Demo() {
  return (
    <div className="grid w-[600px] max-w-full gap-6 text-[13px] leading-5 sm:grid-cols-[200px_minmax(0,1fr)]">
      <ScrollArea maxHeight={232} fade aria-label="执行步骤">
        <ol className="pr-3">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3 py-1.5"><span className="w-4 text-right tabular-nums text-[var(--fu-ink-3)]">{i + 1}</span>{step}</li>
          ))}
        </ol>
      </ScrollArea>
      <div className="flex min-w-0 flex-col gap-6">
        <ScrollArea orientation="horizontal" fade aria-label="改动的文件">
          <ul className="flex w-max gap-2 pb-3">
            {files.map((file) => (
              <li key={file} className="flex items-center gap-1.5 rounded-md bg-[var(--fu-fill)] px-2 py-1"><FileCode2 aria-hidden className="size-3.5" />{file}</li>
            ))}
          </ul>
        </ScrollArea>
        <ScrollArea orientation="both" type="always" maxHeight={128} aria-label="部署日志">
          <pre className="m-0 w-max pb-3 pr-4 font-[family-name:var(--fu-mono)] text-[12px] leading-6 text-[var(--fu-ink-2)]">{log.join('\n')}</pre>
        </ScrollArea>
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'scroll-area',
  name: 'ScrollArea',
  title: '滚动区域',
  summary: '固定大小的滚动区域，细滚动条在需要时出现，支持横向、纵向和边缘淡出。',
  render: () => <Demo />,
  code: `import { ScrollArea } from '@/components/affectui/scroll-area-clean'

const steps = ['读取任务说明', '查找相关代码', '复现问题', '修改重试顺序', '补充测试', '运行测试', '检查改动', '等待评审']

export function Example() {
  return (
    <ScrollArea maxHeight={160} fade aria-label="执行步骤" style={{ width: 240 }}>
      <ol style={{ margin: 0, paddingLeft: 24, lineHeight: '32px' }}>
        {steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
    </ScrollArea>
  )
}`,
})
