import { TimePicker } from '@/components/kit/time-picker-clean'
import { defineKit } from '../kit'
import { TimePickerExample } from '../examples/time-picker'
import code from '../examples/time-picker.tsx?raw'

export default defineKit({
  slug: 'time-picker',
  name: 'TimePicker',
  title: '时间选择器',
  summary: '输入或从列表里选择一天中的某个时间，支持 12 和 24 小时制以及可选范围。',
  thumb: () => <TimePicker locale="zh-CN" label="发送日报" defaultValue="17:45" />,
  render: () => <TimePickerExample />,
  code,
})
