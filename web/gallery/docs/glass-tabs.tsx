import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/tabs'
import code from '../examples/glass/tabs.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-tabs',
  source: 'glass',
  summary: '切换任务视图，使用方向键在选项间移动。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassTabs', props: [
    { name: 'items', type: "TabItem[]", description: '每项提供 value、label 和 content，并用 label 命名整组。' },
  ] }],
  whenToUse: ['在同一任务内切换相关视图。'],
  whenNot: ['跨页面跳转或多选列表。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassTabs。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
