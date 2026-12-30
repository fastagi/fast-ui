import { DragMove } from '@/components/fastui/visuals'

export function Example({ en = false } = {}) {
  return <DragMove label={en ? 'Move' : '移动'}>FastUI</DragMove>
}
