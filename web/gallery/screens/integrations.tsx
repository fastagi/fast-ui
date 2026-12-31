import { publicPath } from '../mount'
import { useEffect, useRef, useState } from 'react'
import { IntegrationsPage, type Integration } from '@/components/blocks/integrations-page'
import { Info } from 'lucide-react'
import { pageState, setDemo, useDemo } from './parts/demo'
import { Stage } from './parts/stage'

// Product marks stay in the gallery. Sources and licenses are in public/integration-logos/NOTICE.md.
function app(id: string, name: string, category: string, description: string, permissions: string[], keywords: string[] = []) {
  const format = id === 'docs' ? 'ico' : id === 'feishu' || id === 'wechat' ? 'png' : 'svg'
  const size = ['figma', 'feishu', 'wechat', 'docs'].includes(id) ? 24 : id === 'vercel' ? 19 : 21
  return {
    id, name, category, description, permissions, keywords,
    icon: (
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[min(12px,calc(var(--fu-r-control)*1.6))] bg-white shadow-[inset_0_0_0_1px_rgba(20,20,20,0.06),0_1px_2px_var(--fu-shade)]">
        <img alt="" src={publicPath(`/integration-logos/${id}.${format}`)} width={size} height={size} className="aspect-square object-contain" />
      </span>
    ),
  }
}

const catalog: Omit<Integration, 'connected'>[] = [
  app('slack', 'Slack', '沟通协作', '把任务进展发到团队频道', ['查看可用频道', '向指定频道发送消息']),
  app('feishu', '飞书', '沟通协作', '在群聊中接收审批提醒', ['读取所选群组名称', '发送审批卡片'], ['lark', 'feishu']),
  app('gmail', 'Gmail', '沟通协作', '将会议结论整理成邮件草稿', ['查看所选邮件', '创建草稿，不会自动发送'], ['邮箱']),
  app('wechat', '企业微信', '沟通协作', '向项目群推送每日工作摘要', ['查看所选群组', '推送工作摘要'], ['wecom', 'wechat']),
  app('github', 'GitHub', '研发与部署', '审查代码改动，跟踪合并请求', ['读取所选仓库的代码', '查看合并请求并发表评论'], ['git', 'pr']),
  app('gitlab', 'GitLab', '研发与部署', '查看流水线和构建日志', ['读取项目列表', '查看流水线状态和日志'], ['ci']),
  app('vercel', 'Vercel', '研发与部署', '获取部署状态和预览链接', ['读取项目名称', '查看部署记录与预览地址']),
  app('webhook', 'Webhook', '研发与部署', '把任务事件推送到指定服务', ['读取任务状态', '发送任务事件到示例端点']),
  app('linear', 'Linear', '项目管理', '将反馈转成待办并同步进度', ['读取项目与成员列表', '创建和更新工作项'], ['issue']),
  app('jira', 'Jira', '项目管理', '跟踪缺陷与迭代计划', ['读取项目和迭代信息', '查看并更新缺陷状态']),
  app('figma', 'Figma', '项目管理', '查看设计稿，整理评审意见', ['读取所选设计文件', '查看和回复评论'], ['设计']),
  app('calendar', 'Google Calendar', '项目管理', '安排会议和截止提醒', ['查看日历空闲时间', '创建日程'], ['日历']),
  app('notion', 'Notion', '文档与存储', '检索知识库，归档项目记录', ['读取已分享的页面', '在指定目录创建文档']),
  app('drive', 'Google Drive', '文档与存储', '查找团队共享文件', ['搜索所选文件夹', '只读访问共享文件'], ['云盘']),
  app('docs', '腾讯文档', '文档与存储', '汇总文档内容与批注', ['读取指定文档和批注'], ['tencent']),
  app('confluence', 'Confluence', '文档与存储', '查找团队规范与决策记录', ['只读访问所选空间', '搜索页面标题和正文']),
]

const storageKey = 'fastui-integrations-demo'
const initial = ['slack', 'github', 'notion']
function readConnections(): string[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(saved)) return catalog.map((item) => item.id).filter((id) => saved.includes(id))
  } catch { /* Storage can be disabled. */ }
  return initial
}

function Content() {
  const { mode, favoriteApps } = useDemo()
  const [ids, setIds] = useState(readConnections)
  const generation = useRef(0)
  useEffect(() => () => { generation.current++ }, [])
  return (
    <IntegrationsPage favoriteIds={favoriteApps} onFavoriteChange={favoriteApps=>setDemo({favoriteApps})}
      {...pageState(mode)}
      error={mode === 'error' ? '应用目录暂时不可用，请稍后重试。' : undefined}
      offline={mode === 'offline'}
      notice={<span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--fu-ink-3)]"><Info aria-hidden size={14} />本地演示 · 不会授权真实账号</span>}
      apps={mode === 'empty' ? [] : catalog.map((item) => ({ ...item, connected: ids.includes(item.id) }))}
      onConnectionChange={async (id, connected) => {
        const current = generation.current
        await new Promise((resolve) => setTimeout(resolve, 600))
        if (generation.current !== current) return
        const next = connected ? [...ids, id] : ids.filter((value) => value !== id)
        try { sessionStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* Keep in memory. */ }
        setIds(next)
      }}
    />
  )
}

function Integrations() {
  return (
    <Stage slug="integrations" block="integrations-page" onReset={() => {
      try { sessionStorage.removeItem(storageKey) } catch { /* The stage also remounts Content. */ }
    }}>
      <Content />
    </Stage>
  )
}

export default { Component: Integrations }
