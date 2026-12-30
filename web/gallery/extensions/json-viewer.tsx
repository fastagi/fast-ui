import { JsonViewer } from '@/components/fastui/records'

export function Example() {
  return <JsonViewer value={{ name: 'Atlas', ready: true, build: { id: 42, tags: ['UI', 'Web'] } }} />
}
