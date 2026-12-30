import { Highlight } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return <Highlight text={en ? 'FastUI · A library for teams' : 'FastUI · 为团队设计的组件库'} query="FastUI" />
}
