import { Checkbox } from '@/components/kit/checkbox-clean'
import { defineKit } from '../kit'
import { CheckboxExample, topics } from '../examples/checkbox'
import code from '../examples/checkbox.tsx?raw'

export default defineKit({
  slug: 'checkbox',
  name: 'Checkbox',
  title: '复选框',
  summary: '可以带说明和报错的勾选框，全选只选了一部分时显示横线，也能做成整行可点的卡片。',
  thumb: () => <div className="grid gap-3">{topics.map((item, i) => <Checkbox key={item.id} label={item.label} defaultChecked={i < 2} />)}</div>,
  render: () => <CheckboxExample />,
  code,
})
