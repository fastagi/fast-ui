import { useState } from 'react'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/affectui/resizable-clean'
import { defineOriginal } from '../originals'

const tasks = [
  { id: 'login', title: '修复登录重试', output: '找到原因：令牌过期后没有重新获取。已改为先刷新令牌，再重试一次，并补了两个测试。', log: ['读取 auth/session.ts', '修改 2 个文件', '运行 48 个测试', '全部通过'] },
  { id: 'search', title: '加快搜索接口', output: '查询缺少索引。加上之后，同样的请求从 820 毫秒降到 64 毫秒。', log: ['分析慢查询', '新增 1 个迁移', '对比前后耗时', '等待评审'] },
  { id: 'docs', title: '更新部署文档', output: '补上了回滚步骤，并删掉两段已经不适用的说明。', log: ['检查现有文档', '修改 1 个文件', '检查链接', '已提交'] },
]

function Demo() {
  const [id, setId] = useState('login')
  const task = tasks.find((t) => t.id === id) ?? tasks[0]
  return (
    <div className="h-[300px] w-[600px] max-w-full overflow-hidden rounded-xl bg-[var(--fu-surface)] text-[13px] leading-5 shadow-[var(--fu-shadow)]">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={32} minSize={22} maxSize={50} collapsible>
          <div className="flex min-w-[120px] flex-col gap-0.5 p-2">
            {tasks.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === id}
                onClick={() => setId(t.id)}
                className="truncate rounded-md px-2 py-1.5 text-left hover:bg-[var(--fu-fill)] aria-pressed:bg-[var(--fu-fill)]"
              >
                {t.title}
              </button>
            ))}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="调整任务列表宽度" />
        <ResizablePanel defaultSize={68} minSize={40}>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={56} minSize={25}>
              <div className="p-4">
                <p className="font-medium">{task.title}</p>
                <p className="mt-1 text-[var(--fu-ink-2)]">{task.output}</p>
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="调整日志高度" />
            <ResizablePanel defaultSize={44} minSize={20} collapsible>
              <ol className="px-4 py-3 font-[family-name:var(--fu-mono)] text-[12px] text-[var(--fu-ink-2)]">
                {task.log.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export default defineOriginal({
  slug: 'resizable',
  name: 'Resizable',
  title: '可调分栏',
  summary: '拖动中间的线调整左右或上下区域的大小，拖到很窄时会收起，也能用键盘操作。',
  render: () => <Demo />,
  code: `import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/affectui/resizable-clean'

export function Example() {
  return (
    <div style={{ height: 320 }}>
      <ResizablePanelGroup direction="horizontal" onLayout={(sizes) => console.log(sizes)}>
        <ResizablePanel defaultSize={30} minSize={20} maxSize={50} collapsible>
          任务列表
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="调整任务列表宽度" />
        <ResizablePanel defaultSize={70} minSize={40}>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={65} minSize={25}>运行结果</ResizablePanel>
            <ResizableHandle aria-label="调整日志高度" />
            <ResizablePanel defaultSize={35} minSize={15} collapsible>运行日志</ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}`,
})
