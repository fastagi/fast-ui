import { TagInput } from '@/components/kit/tag-input-clean'
import { defineKit } from '../kit'
import { TagInputExample } from '../examples/tag-input'
import code from '../examples/tag-input.tsx?raw'

export default defineKit({
  slug: 'tag-input',
  name: 'TagInput',
  title: '标签输入框',
  summary: '在一个输入框里填写多个值，每个值变成一个小标签，支持批量粘贴和逐个校验。',
  thumb: () => <TagInput label="任务标签" defaultValue={["前端","性能优化"]} placeholder="添加标签" />,
  render: () => <TagInputExample />,
  code,
})
