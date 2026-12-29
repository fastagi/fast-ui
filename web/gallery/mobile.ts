export const screens = {
  team: ['智能体列表', 'Agent list'],
  chat: ['智能体对话', 'Agent chat'],
  approval: ['授权面板', 'Approval sheet'],
  tasks: ['任务看板', 'Task cards'],
  activity: ['执行记录', 'Activity log'],
  profile: ['智能体设置', 'Agent profile'],
  create: ['创建智能体', 'New agent'],
  brief: ['离线简报', 'Catch up'],
  live: ['实时接管', 'Live view'],
  schedule: ['定时任务', 'Scheduled tasks'],
  calendar: ['日历', 'Calendar'],
  runs: ['运行概览', 'Runs'],
  detail: ['运行详情', 'Run detail'],
  health: ['健康监测', 'Agent health'],
  incident: ['故障回溯', 'Incident'],
  usage: ['用量趋势', 'Usage'],
  time: ['时间分配', 'Time split'],
  insights: ['团队洞察', 'Agent insights'],
  answer: ['问答', 'Chat answer'],
  research: ['深度研究', 'Deep research'],
  voice: ['语音对话', 'Voice chat'],
  images: ['图像创作', 'Images'],
  results: ['图片结果', 'Image results'],
  folders: ['收藏夹', 'Saved folders'],
  history: ['对话历史', 'Chat history'],
  project: ['项目空间', 'AI project'],
  memory: ['记忆面板', 'Memory sheet'],
  preferences: ['助手偏好', 'AI settings'],
  welcome: ['欢迎登录', 'Welcome'],
  launch: ['启动页', 'Launch screen'],
  pro: ['进阶智能体', 'Pro agents'],
  upgrade: ['方案选择', 'Upgrade sheet'],
  connect: ['连接应用', 'Connect sheet'],
} as const
export type Screen = keyof typeof screens
export const screenIds = Object.keys(screens) as Screen[]
export const sections = [
  ['全部', 'All'],
  ['智能体', 'Agents'],
  ['任务与分析', 'Operations'],
  ['对话与创作', 'Creative'],
  ['个人空间', 'Workspace'],
  ['登录与方案', 'Access'],
]
export const groups = [
  screenIds,
  screenIds.slice(0, 9),
  screenIds.slice(9, 18),
  screenIds.slice(18, 24),
  screenIds.slice(24, 28),
  screenIds.slice(28),
]
export interface Flow {
  id: string
  name: [string, string]
  steps: Screen[]
  hint: [string, string]
}
export const flows: Flow[] = [
  {
    id: 'review',
    name: ['处理简报', 'Catch up'],
    steps: ['brief', 'team', 'chat', 'approval', 'activity'],
    hint: [
      '打开待办，选择小蓝，查看授权请求并作出决定。长按或轻触两次可确认。',
      'Open the inbox, select Drift, then review and resolve the request.',
    ],
  },
  {
    id: 'first',
    name: ['首个智能体', 'First agent'],
    steps: ['create', 'connect', 'chat', 'approval', 'tasks'],
    hint: [
      '选一个角色并命名，连接工作区，回答问题并确认首次任务。',
      'Choose a role, connect the workspace, answer a question and review the first task.',
    ],
  },
  {
    id: 'incident',
    name: ['处理故障', 'Resolve incident'],
    steps: ['health', 'detail', 'incident', 'approval', 'health'],
    hint: [
      '定位失败的运行，检查变更，授权回退后复查健康状态。',
      'Inspect a failed run and its change, approve rollback and check recovery.',
    ],
  },
  {
    id: 'research',
    name: ['研究周报', 'Research'],
    steps: ['research', 'live', 'research', 'schedule'],
    hint: [
      '提交问题，接管并确认来源，核查报告后开启每周更新。',
      'Start a study, confirm a source in live view, then schedule weekly updates.',
    ],
  },
  {
    id: 'settings',
    name: ['调整权限', 'Autonomy'],
    steps: ['insights', 'time', 'profile', 'time'],
    hint: [
      '查看等待时间，调整操作权限，比较预计节省的时间。',
      'Inspect delays, change permissions and compare projected time saved.',
    ],
  },
  {
    id: 'image',
    name: ['灵感收藏', 'Image studio'],
    steps: ['images', 'results', 'folders'],
    hint: [
      '输入灵感，左右滑动比较作品，生成相似款并收藏。',
      'Describe an idea, swipe to compare, remix and save a favorite.',
    ],
  },
  {
    id: 'chat',
    name: ['资料问答', 'Chat'],
    steps: ['project', 'answer', 'folders'],
    hint: [
      '添加资料，提问，查看引用并把回答存入收藏夹。',
      'Attach a source, ask a question, inspect a citation and save the answer.',
    ],
  },
  {
    id: 'voice',
    name: ['语音纪要', 'Voice'],
    steps: ['voice', 'answer'],
    hint: [
      '选声音，模拟麦克风授权和对话，结束后查看摘要。',
      'Choose a voice, simulate access and a conversation, then read the summary.',
    ],
  },
  {
    id: 'login',
    name: ['首次登录', 'Login'],
    steps: ['launch', 'welcome', 'team'],
    hint: ['选择邮箱登录，输入演示验证码和昵称。', 'Choose email, enter the demo code and a display name.'],
  },
  {
    id: 'paywall',
    name: ['体验升级', 'Upgrade'],
    steps: ['answer', 'pro', 'upgrade', 'answer'],
    hint: [
      '体验额度用尽、选择方案和恢复问答。仅演示，不收费。',
      'Try the quota limit, choose a plan and resume chat. No real purchase.',
    ],
  },
]
export const legacy: Flow[] = [
  {
    id: 'track',
    name: ['追踪任务', 'Track a task'],
    steps: ['tasks', 'activity', 'chat'],
    hint: ['打开任务并发送消息。', 'Inspect a task and send a message.'],
  },
]
export function mobileMarkdown() {
  return [
    '# 移动端 · Mobile Web',
    '交互演示使用本地示例数据，不执行真实操作。每个预览独立，流程内共享状态。',
    '## Screens',
    ...screenIds.map((id) => '- ' + screens[id].join(' · ') + ' · ?screen=' + id),
    '## Flows',
    ...flows.map(
      (f) => '- ' + f.name.join(' · ') + ' · ?flow=' + f.id + ' — ' + f.steps.map((id) => screens[id][0]).join(' → '),
    ),
    'Use FastUI AgentSprite, StatusBadge and Button. Keep approval scope visible. Pair status colors with text. Preserve draft messages when navigating.',
  ].join('\n\n')
}
