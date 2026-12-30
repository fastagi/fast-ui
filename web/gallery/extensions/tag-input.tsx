import { TagInput } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <TagInput label={en ? 'Press Enter to add' : '输入后按回车'} initial={['Web', 'Design']} />
}
