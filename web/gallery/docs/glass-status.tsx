import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/status'
import code from '../examples/glass/status.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-status',
  source: 'glass',
  summary: '用发光圆点和明确文字区分运行、完成、待确认和错误。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassStatus', props: [
    { name: 'tone', type: "'info' | 'success' | 'warning' | 'danger'", description: '圆点语义色。children 用简短文字说明状态。' },
  ] }],
  whenToUse: ['给已发生的状态加标记。'],
  whenNot: ['状态标签不能代替可点击按钮。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassStatus。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
