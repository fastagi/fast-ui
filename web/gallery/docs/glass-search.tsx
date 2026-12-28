import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/search'
import code from '../examples/glass/search.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-search',
  source: 'glass',
  summary: '输入关键词筛选资源，保留原生搜索框和键盘反馈。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassSearch', props: [
    { name: 'label', type: "string", description: '搜索框的可访问名称。支持原生输入属性与 ref。' },
  ] }],
  whenToUse: ['少量内容就地过滤。'],
  whenNot: ['需要完整下拉选项导航的组合框。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassSearch。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
