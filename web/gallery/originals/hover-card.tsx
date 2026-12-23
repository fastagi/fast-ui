import { Bot, FileCode2, GitPullRequest } from 'lucide-react'
import type { ReactNode } from 'react'
import { HoverCard } from '@/components/affectui/hover-card-clean'
import { defineOriginal } from '../originals'

const link = 'font-medium underline decoration-dotted underline-offset-4'

function Preview({ icon, name, note, children, facts }: { icon: ReactNode; name: string; note: string; children: ReactNode; facts: [string, string][] }) {
  return (
    <div className="grid gap-2.5">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 flex-none place-items-center rounded-lg bg-current/5 [&>svg]:size-4">{icon}</span>
        <div className="min-w-0">
          <div className="font-medium">{name}</div>
          <div className="text-[12px] leading-4 opacity-60">{note}</div>
        </div>
      </div>
      <div className="opacity-75">{children}</div>
      <dl className="m-0 flex gap-5 text-[12px] leading-4">
        {facts.map(([term, value]) => (
          <div key={term} className="flex gap-1.5"><dt className="opacity-60">{term}</dt><dd className="m-0 font-medium tabular-nums">{value}</dd></div>
        ))}
      </dl>
    </div>
  )
}

function Demo() {
  return (
    <div className="w-[420px] max-w-full text-[14px] leading-7">
      <HoverCard
        width={288}
        content={
          <Preview icon={<Bot />} name="审查助手" note="空闲，3 分钟前完成任务" facts={[['本周审查', '46'], ['发现问题', '18']]}>
            检查每个合并请求的逻辑、测试和安全风险。
          </Preview>
        }
      >
        <a className={link} href="https://example.com/agents/review" target="_blank" rel="noreferrer">审查助手</a>
      </HoverCard>
      {' 看完了 '}
      <HoverCard
        side="top"
        align="center"
        width={300}
        content={
          <Preview icon={<GitPullRequest />} name="修复重复退款" note="#482，等待合并" facts={[['文件', '6'], ['新增', '+124'], ['删除', '-38']]}>
            给退款请求加上幂等键，重试时不再重复扣款。
          </Preview>
        }
      >
        <a className={link} href="https://example.com/pulls/482" target="_blank" rel="noreferrer">合并请求 #482</a>
      </HoverCard>
      {'，建议先给 '}
      <HoverCard
        align="end"
        openDelay={200}
        content={
          <Preview icon={<FileCode2 />} name="refund.ts" note="src/payments，218 行" facts={[['测试覆盖', '71%'], ['最近修改', '今天']]}>
            处理退款的创建、重试和回调。
          </Preview>
        }
      >
        <a className={link} href="https://example.com/files/refund" target="_blank" rel="noreferrer">refund.ts</a>
      </HoverCard>
      {' 补上超时的测试，再部署到预发环境。'}
    </div>
  )
}

export default defineOriginal({
  slug: 'hover-card',
  name: 'HoverCard',
  title: '悬停卡片',
  summary: '鼠标停在链接或名字上时，先看到它的简介，不用离开当前页面。',
  render: () => <Demo />,
  code: `import { HoverCard } from '@/components/affectui/hover-card-clean'

export function Example() {
  return (
    <HoverCard
      width={288}
      content={
        <div>
          <strong>审查助手</strong>
          <p style={{ margin: '4px 0 8px' }}>检查每个合并请求的逻辑、测试和安全风险。</p>
          <a href="https://example.com/agents/review">查看智能体</a>
        </div>
      }
    >
      <a href="https://example.com/agents/review">审查助手</a>
    </HoverCard>
  )
}`,
})
