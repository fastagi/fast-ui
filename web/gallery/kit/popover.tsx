import { defineKit } from '../kit'
import { PopoverExample } from '../examples/popover'
import code from '../examples/popover.tsx?raw'

export default defineKit({
  slug: 'popover',
  name: 'Popover',
  title: '浮层卡片',
  summary: '贴着按钮弹出的小卡片，可以放说明或短表单，点外面或按 Esc 就关闭。',
  render: () => <PopoverExample />,
  code,
})
