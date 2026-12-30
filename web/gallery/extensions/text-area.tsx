import { TextArea } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <TextArea
      rows={3}
      maxLength={200}
      aria-label={en ? 'Notes' : '备注'}
      placeholder={en ? 'Add a note' : '添加备注'}
    />
  )
}
