import { useEnglish } from '../locale'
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
  const en = useEnglish()
  return (
    <article className="max-w-[680px]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-medium leading-7 tracking-[-0.01em]">{en ? 'Get started' : '开始使用'}</h1>
          <p className="mt-0.5 text-[13px] leading-5 text-[var(--fu-ink-2)]">{en ? 'Requires React 19, Tailwind CSS and a project configured for shadcn.' : '需要 React 19、Tailwind CSS，以及已经装好 shadcn 的项目。'}</p>
        </div>
        <ForAI path="/start" markdown={pageAt('/start')!.markdown!} prompt={(url) => `先读 ${url}，按里面的步骤在这个项目里装好 FastUI。`} />
      </div>
      <Step title={en ? 'Install a component' : '安装一个组件'} note={en ? 'Start with Task Card. The command includes its dependencies and theme.' : <>先装一个<Link href="/components/task-card" className="mx-0.5 text-[var(--fu-ink)] underline decoration-[var(--fu-ink-3)] underline-offset-[3px]">任务卡</Link>试试。它依赖的组件和主题文件会一起装好。</>}><Install item="task-card" /></Step>
      <Step title={en ? 'Apply a theme' : '导入主题'} note={en ? 'Import the stylesheet once. Set data-fu-theme on the root element and add the dark class for dark mode.' : <>在根布局导入一次样式。换主题改 <code className={mono}>data-fu-theme</code>，深色模式加 <code className={mono}>dark</code> 这个 class。</>}><Code code={layoutExample} file="app/layout.tsx" /></Step>
      <Step title={en ? 'Share with an agent' : '让 AI 照着写'} note={en ? 'Copy the project guidance into AGENTS.md or CLAUDE.md.' : <>放进项目的 AGENTS.md 或 CLAUDE.md。组件目录在 <a href="/llms.txt" className="text-[var(--fu-ink)] underline decoration-[var(--fu-ink-3)] underline-offset-[3px]">{origin()}/llms.txt</a>。</>}><Code code={en ? `Read ${origin()}/llms.txt and the relevant component Markdown before choosing a component. Follow ${origin()}/spec.md for layout, color and interaction. Check focus, errors, empty states, narrow screens and reduced motion.` : agentRule()} file="AGENTS.md" wrap /></Step>
      <Step title={en ? 'Share an image' : '把组件截图给 Agent'} note={en ? 'Open the camera beside a state or live preview. Review the image, then copy the PNG and the design details separately.' : '在状态或预览旁点击相机，检查图片，再分别复制图片和设计信息，粘贴到 Agent 对话中。'}>
        <Link href="/spec#button-states" className="text-sm text-[var(--fu-on-soft)] underline underline-offset-4">{en ? 'Try the button guide' : '试试截取按钮状态'}</Link>
      </Step>
      <Step title={en ? 'Use registry names' : '用短名字安装'} note={en ? 'Configure the FastUI registry for short names and optional shadcn MCP discovery.' : <>在配置里加上 FastUI，之后写 <code className={mono}>@fastui/task-card</code> 就能装，shadcn 的 MCP 也能搜到。</>}><Code code={registryConfig()} file="components.json" /></Step>
    </article>
  )
}
