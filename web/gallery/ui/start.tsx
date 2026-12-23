import type { ReactNode } from 'react'
import { agentRule, layoutExample, pageAt, registryConfig } from '../pages'
import { Link } from '../router'
import { origin } from '../site'
import { Code } from './code'
import { ForAI } from './for-ai'
import { Install } from './install'

function Step({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-[15px] font-medium leading-6">{title}</h2>
      <p className="mb-3 mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{note}</p>
      {children}
    </section>
  )
}
const mono = 'font-[family-name:var(--fu-mono)] text-[12px] text-[var(--fu-ink)]'

export function Start() {
  return (
    <article className="max-w-[680px]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-medium leading-7 tracking-[-0.01em]">开始使用</h1>
          <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">需要 React 19、Tailwind CSS，以及已经装好 shadcn 的项目。</p>
        </div>
        <ForAI path="/start" markdown={pageAt('/start')!.markdown!} prompt={(url) => `先读 ${url}，按里面的步骤在这个项目里装好 FastUI。`} />
      </div>
      <Step title="安装一个组件" note={<>先装一个<Link href="/components/task-card" className="mx-0.5 text-[var(--fu-ink)] underline decoration-[var(--fu-ink-3)] underline-offset-[3px]">任务卡</Link>试试。它依赖的组件和主题文件会一起装好。</>}><Install item="task-card" /></Step>
      <Step title="导入主题" note={<>在根布局导入一次样式。换主题改 <code className={mono}>data-fu-theme</code>，深色模式加 <code className={mono}>dark</code> 这个 class。</>}><Code code={layoutExample} file="app/layout.tsx" /></Step>
      <Step title="让 AI 照着写" note={<>放进项目的 AGENTS.md 或 CLAUDE.md。组件目录在 <a href="/llms.txt" className="text-[var(--fu-ink)] underline decoration-[var(--fu-ink-3)] underline-offset-[3px]">{origin()}/llms.txt</a>。</>}><Code code={agentRule()} file="AGENTS.md" wrap /></Step>
      <Step title="用短名字安装" note={<>在配置里加上 FastUI，之后写 <code className={mono}>@fastui/task-card</code> 就能装，shadcn 的 MCP 也能搜到。</>}><Code code={registryConfig()} file="components.json" /></Step>
    </article>
  )
}
