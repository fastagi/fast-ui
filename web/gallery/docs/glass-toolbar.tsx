import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/toolbar'
import code from '../examples/glass/toolbar.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-toolbar',
  source: 'glass',
  summary: '把同类图标操作放在一层玻璃上，切换字重、斜体和文本装饰。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassToolbar', props: [
    { name: 'label', type: "string", description: '为按钮组提供可访问名称。子按钮单独指定 aria-label。' },
  ] }],
  whenToUse: ['一组频繁使用的图标操作。'],
  whenNot: ['不相关的操作不要混成一组。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassToolbar。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
