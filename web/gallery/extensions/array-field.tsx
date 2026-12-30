import { ArrayField } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <ArrayField name="members" label={en ? 'Member' : '成员'} add={en ? 'Add member' : '添加成员'} />
}
