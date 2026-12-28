import { DatePicker } from '@/components/kit/date-picker-clean'
import { defineKit } from '../kit'
import { DatePickerExample, inDays } from '../examples/date-picker'
import code from '../examples/date-picker.tsx?raw'

export default defineKit({
  slug: 'date-picker',
  name: 'DatePicker',
  title: '日期选择',
  summary: '点输入框打开月历选一天，可以限定范围或排除某些日子，全程都能用键盘操作。',
  thumb: () => <DatePicker locale="zh-CN" label="上线日期" defaultValue={inDays(3)} />,
  render: () => <DatePickerExample />,
  code,
})
