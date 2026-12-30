import { Cascader } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <Cascader
      label={en ? 'Choose project' : '选择项目'}
      options={[
        { label: 'Studio', children: [{ label: 'Web' }, { label: 'App' }] },
        { label: 'Cloud', children: [{ label: 'API' }] },
      ]}
    />
  )
}
