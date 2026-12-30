import { Feedback } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  return (
    <Feedback
      label={en ? 'Helpful?' : '有帮助吗？'}
      options={[en ? 'Helpful' : '有帮助', en ? 'Needs work' : '需要改进']}
    />
  )
}
