import { defineKit } from '../kit'
import { TooltipExample } from '../examples/tooltip'
import code from '../examples/tooltip.tsx?raw'

export default defineKit({
  slug: 'tooltip',
  name: 'Tooltip',
  title: '文字提示',
  summary: '鼠标停留或键盘聚焦时，在控件旁边显示一小段说明，可以附上快捷键。',
  render: () => <TooltipExample />,
  code,
})
