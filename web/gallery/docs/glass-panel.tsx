import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/panel'
import code from '../examples/glass/panel.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-panel',
  source: 'glass',
  summary: '在单层浮窗里查看和收起交付文件，避免叠加多个透明表面。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassPanel', props: [
    { name: 'children', type: "ReactNode", description: '面板正文和操作区。' },
  ] }],
  whenToUse: ['用于少量上下文与一个清晰动作。'],
  whenNot: ['长文章或有复杂层级的表单。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassPanel。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
