import { Switch } from '@/components/kit/switch-clean'
import { defineKit } from '../kit'
import { SwitchExample } from '../examples/switch'
import code from '../examples/switch.tsx?raw'

export default defineKit({
  slug: 'switch',
  name: 'Switch',
  title: '开关',
  summary: '打开或关闭一项立即生效的设置，可以带说明文字，也可以靠右排成设置行。',
  thumb: () => <div className="grid w-[220px] gap-4"><Switch placement="end" label="自动运行测试" defaultChecked /><Switch placement="end" label="通过后自动合并" /></div>,
  render: () => <SwitchExample />,
  code,
})
