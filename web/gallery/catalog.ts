import { extensionDocs } from './extended'
import extensions from './extensions.json'
import type { ComponentDoc, ModuleId } from './doc'

const list = (text: string) =>
  text.split('|').map((entry) => {
    const [name, title] = entry.split(' ')
    return { name, title, slug: name.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase() }
  })

/** Ordered by how agent work moves, not by widget type. */
export const modules: { id: ModuleId; extended?: boolean; motion?: boolean; title: string; question: string; items: { name: string; title: string; slug: string }[] }[] = [
  { id: 'brief', title: '派单', question: '一句话能不能派出去？', items: list('Composer 派单输入框|TaskCard 任务卡|PlanCard 计划卡|AgentPicker 选员工|RepoPicker 选仓库|BudgetField 预算') },
  { id: 'run', title: '执行', question: '它现在做到哪了？', items: list('RunTimeline 时间线|ToolActivity 工具活动|ThinkingIndicator 思考状态|LogStream 实时日志|RunControls 运行控制|AgentTree 子任务树|ContextMeter 上下文用量') },
  { id: 'decision', title: '等你', question: '现在需要我做什么？', items: list('DecisionCard 审批卡|DecisionQueue 待处理队列|QuestionBlock 提问|PermissionScope 权限范围|BudgetGate 预算确认|AwaySummary 离开期间') },
  { id: 'review', title: '验收', question: '凭什么说它做完了？', items: list('CheckList 验收清单|DiffView 改动对比|EvidenceViewer 证据查看|DefectNote 缺陷记录|ReviewVerdict 验收结论|PreviewCompare 前后对比') },
  { id: 'ship', title: '交付', question: '东西去哪了？', items: list('PullRequestCard 交付卡|MergeStatus 合并状态|VersionHistory 版本记录|ReleaseNote 发布说明|ArtifactCard 产物卡') },
  { id: 'chat', title: '对话', question: '它在跟我说什么？', items: list('Message 消息|MarkdownBlock 正文|MentionMenu 提及菜单|SlashMenu 命令菜单|HandoffNote 交接说明') },
  { id: 'fleet', title: '团队与设备', question: '谁有空，谁掉线了？', items: list('DeviceStatus 执行设备|AgentAvatar 员工头像|AgentSprite 精灵|AgentSpriteProvider 精灵头像配置|AgentCard 员工卡|CapacityBar 负载|PairDevice 配对设备|ScheduleList 定时任务') },
  { id: 'base', title: '基础件', question: '所有组件的底子', items: list('Button 按钮|StatusBadge 状态标签|StatusDot 状态点|Card 卡片|EmptyState 空状态|Field 输入框|Checkbox 勾选框|Radio 单选|Slider 滑块|Progress 进度条|Select 选择|Dialog 弹窗|Menu 菜单|Tabs 标签页|Tooltip 提示|Toast 通知|Skeleton 骨架屏|NumberTicker 数字滚动') },
  ...extensions.map(group => ({ ...group, id: group.id as ModuleId, extended: true, motion: group.id === 'interaction' || group.id.startsWith('motion-'), question: '' })),
  { id: 'glass', title: '液态玻璃', question: '哪些操作适合放在独立浮层？', items: list('GlassPanel 玻璃面板|GlassButton 玻璃按钮|GlassSwitch 玻璃开关|GlassTabs 玻璃分段导航|GlassSearch 玻璃搜索框|GlassStatus 玻璃状态标签|GlassToolbar 玻璃工具栏|GlassProgress 玻璃进度条') },
]

const found = import.meta.glob<{ default: ComponentDoc }>('./docs/*.tsx', { eager: true })
const sources = import.meta.glob<string>('../components/fastui/*.tsx', { query: '?raw', import: 'default' })

export const docs = new Map(Object.values(found).map(({ default: doc }) => [doc.slug, doc]))
for (const doc of extensionDocs) docs.set(doc.slug, doc)
/** Fetched when someone asks for it. All sources together would triple the size of every page. */
export const sourceOf = (doc: ComponentDoc) => sources[`../components/fastui/${doc.source}.tsx`]()

export const entries = modules.flatMap((module) =>
  module.items.map((item) => ({ ...item, module, doc: docs.get(item.slug) })),
)
export type Entry = (typeof entries)[number]
