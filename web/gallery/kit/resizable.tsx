import { defineKit } from '../kit'
import { ResizableExample } from '../examples/resizable'
import code from '../examples/resizable.tsx?raw'

export default defineKit({
  slug: 'resizable',
  name: 'Resizable',
  title: '可调分栏',
  summary: '拖动中间的线调整左右或上下区域的大小，拖到很窄时会收起，也能用键盘操作。',
  render: () => <ResizableExample />,
  code,
})
