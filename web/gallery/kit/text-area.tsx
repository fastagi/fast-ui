import { TextArea } from '@/components/kit/text-area-clean'
import { defineKit } from '../kit'
import { TextAreaExample } from '../examples/text-area'
import code from '../examples/text-area.tsx?raw'

export default defineKit({
  slug: 'text-area',
  name: 'TextArea',
  title: '多行输入框',
  summary: '填写多行文字，高度随内容增长，可以显示字数、展开更多空间，并用快捷键提交。',
  thumb: () => <TextArea label="任务说明" defaultValue="修复登录页在窄屏下按钮被遮住的问题。" />,
  render: () => <TextAreaExample />,
  code,
})
