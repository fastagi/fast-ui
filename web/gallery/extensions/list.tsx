import { List } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return (
    <List
      items={[
        { id: '1', title: en ? 'Design guide' : '设计规范', detail: 'Figma · 2 min' },
        { id: '2', title: en ? 'Component library' : '组件目录', detail: 'React · 14 min' },
      ]}
    />
  )
}
