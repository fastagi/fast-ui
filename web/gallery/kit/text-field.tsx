import { TextField } from '@/components/kit/text-field-clean'
import { defineKit } from '../kit'
import { TextFieldExample } from '../examples/text-field'
import code from '../examples/text-field.tsx?raw'

export default defineKit({
  slug: 'text-field',
  name: 'TextField',
  title: '单行输入框',
  summary: '通用的单行输入框，自带标签、提示、报错、前后缀、清空、显示密码、复制和字数。',
  thumb: () => <TextField label="任务名称" defaultValue="检查登录流程" maxLength={20} counter clearable />,
  render: () => <TextFieldExample />,
  code,
})
