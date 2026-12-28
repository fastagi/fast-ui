import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/progress'
import code from '../examples/glass/progress.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-progress',
  source: 'glass',
  summary: '显示数值与进度，用加减按钮检查起点、终点和中间状态。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassProgress', props: [
    { name: 'value', type: "number", description: '当前值。max 默认 100，label 说明进度的含义。' },
  ] }],
  whenToUse: ['已经知道总量和完成量。'],
  whenNot: ['无法估算终点的等待状态。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassProgress。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
