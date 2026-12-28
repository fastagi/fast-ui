import { backdropControl, glassCode } from '../glass-options'
import { Example } from '../examples/glass/switch'
import code from '../examples/glass/switch.tsx?raw'
import { defineDoc } from '../doc'

export default defineDoc({
  slug: 'glass-switch',
  source: 'glass',
  summary: '整行都可点击。关闭任务通知后，提示音保留原值并暂时禁用。',
  restartOn: [],
  controls: { tone: backdropControl },
  render: ({ tone }, locale) => <Example tone={tone} en={locale === 'en'} />,
  thumb: (locale) => <Example en={locale === 'en'} />,
  code: ({ tone }, locale) => glassCode(code, tone, locale),
  api: [{ component: 'GlassSwitch', props: [
    { name: 'label', type: "ReactNode", description: '可点击的设置标签，支持原生 checked 和 onChange。' },
  ] }],
  whenToUse: ['设置立即生效。'],
  whenNot: ['必须按保存后才提交的多选表单。'],
  forAgents: ['从 @/components/fastui/glass 引入 GlassSwitch。GlassBackdrop 只提供演示背景，可以移除。', '只在使用组件的位置渲染，不改页面主题。避免在同一块阅读内容上叠加多层模糊。'],
})
