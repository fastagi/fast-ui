import { defineKit } from '../kit'
import { SegmentedControlExample } from '../examples/segmented-control'
import code from '../examples/segmented-control.tsx?raw'

export default defineKit({
  slug: 'segmented-control',
  name: 'SegmentedControl',
  title: '分段切换',
  summary: '在几个选项之间切换，选中的底色会滑过去，也可以直接拖动，支持图标和数量。',
  render: () => <SegmentedControlExample />,
  code,
})
