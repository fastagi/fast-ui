import { defineKit } from '../kit'
import { SpinnerExample } from '../examples/spinner'
import code from '../examples/spinner.tsx?raw'

export default defineKit({
  slug: 'spinner',
  name: 'Spinner',
  title: '加载圈',
  summary: '一段转动的小弧线，表示某件事正在进行，大小任意，颜色跟随文字。',
  render: (en) => <SpinnerExample en={en} />,
  code,
})
