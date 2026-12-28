import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/button'
import code from '../examples/glass/button.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-button',
  source: 'glass',
  summary: '比较实色主操作、半透明次操作和圆形图标按钮。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassButton', props: [
    { name: 'variant', type: "'primary' | 'secondary'", description: '主次操作层级，size 可取 md、sm 和 icon。' },
  ] }],
  whenToUse: ['需要在暗色或彩色场景中突出一个动作。'],
  whenNot: ['同等重要的操作不应同时使用主按钮。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassButton。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
