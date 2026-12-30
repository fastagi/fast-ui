import { TreeSelect } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <TreeSelect
      label={en ? 'Projects' : '项目目录'}
      options={[
        { label: 'Studio', children: [{ label: 'Web' }, { label: 'App' }] },
        { label: 'Cloud', children: [{ label: 'API' }] },
      ]}
    />
  )
}
