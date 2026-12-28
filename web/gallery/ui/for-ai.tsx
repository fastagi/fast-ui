import { useEnglish } from '../locale'
import { Bot, ChevronDown, FileText, Link2 } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { Menu } from '@/components/fastui/menu'
import { CopyMark, Roll } from '@/components/fastui/motion'
import { origin } from '../site'
import { useCopy } from './copy'

/** Everything a coding agent needs from this page, in the form each tool takes. */
export function ForAI({ path, markdown, prompt }: { path: string; markdown: () => string | Promise<string>; prompt?: (url: string) => string }) {
  const en = useEnglish()
  const [state, copy] = useCopy()
  const url = origin() + (path === '/' ? '/llms.txt' : `${path}.md`)
  return (
    <Menu
      align="end"
      trigger={<Button variant="secondary" icon={state === 'done' ? <CopyMark done className="size-3.5" /> : <Bot aria-hidden className="size-3.5" />}><span aria-live="polite"><Roll>{en ? state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'For AI' : state === 'done' ? '已复制' : state === 'failed' ? '复制失败' : '给 AI 用'}</Roll></span><ChevronDown aria-hidden className="size-3 text-[var(--fu-ink-3)]" /></Button>}
      items={[
        { label: en ? 'Copy documentation' : '复制整页说明', icon: <FileText />, onSelect: () => copy(markdown()) },
        { label: en ? 'Copy a prompt' : '复制一句提示词', icon: <Bot />, onSelect: () => copy(en ? `Use the FastUI guidance and examples at ${url} for this project.` : prompt?.(url) ?? `先读 ${url}，按里面的规则、参数和安装命令，在这个项目里用上这个组件。`) },
        { label: en ? 'Open Markdown' : '打开 Markdown 页面', icon: <Link2 />, onSelect: () => { window.open(url, '_blank', 'noopener') } },
      ]}
    />
  )
}
