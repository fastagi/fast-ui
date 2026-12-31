import { screens, type Screen } from './mobile'

type ExampleLocation = { href: string; zh: string; en: string }
const mobile = (screen: Screen): ExampleLocation => ({
  href: '/mobile?screen=' + screen,
  zh: screens[screen][0],
  en: screens[screen][1],
})
const integrations = { href: '/screens/integrations', zh: '应用集成', en: 'Integrations' }

export const motionContext: Record<string, ExampleLocation> = {
  'thinking-orb': mobile('voice'),
  'voice-wave': mobile('voice'),
  'task-board': { href: '/screens/tasks?view=board', zh: '任务看板', en: 'Task board' },
  'card-deck': mobile('live'),
  'motion-icon': { href: '/screens/workbench', zh: '工作台', en: 'Workbench' },
  'elastic-slider': mobile('detail'),
  'upload-progress': mobile('project'),
  'rolling-amount': mobile('usage'),
  'page-transition': mobile('project'),
  'motion-menu': { href: '/screens/tasks', zh: '任务筛选', en: 'Task filters' },
  'trace-disclosure': mobile('tasks'),
  'metric-scrubber': mobile('health'),
  'swipe-archive': mobile('runs'),
  'async-action': mobile('answer'),
  'sliding-choice': integrations,
  'bookmark-action': integrations,
}
