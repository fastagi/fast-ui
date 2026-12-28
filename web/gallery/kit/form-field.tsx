import { FormField } from '@/components/kit/form-field-clean'
import { TextField } from '@/components/kit/text-field-clean'
import { defineKit } from '../kit'
import { FormFieldExample } from '../examples/form-field'
import code from '../examples/form-field.tsx?raw'

export default defineKit({
  slug: 'form-field',
  name: 'FormField',
  title: '表单项',
  summary: '给任意输入控件加上标签、提示、错误和字数，并自动关联好无障碍属性。',
  thumb: () => <FormField label="智能体名称" required hint="显示在任务和审查记录中"><TextField defaultValue="审查助手" /></FormField>,
  render: () => <FormFieldExample />,
  code,
})
