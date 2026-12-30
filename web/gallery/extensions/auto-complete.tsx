import { AutoComplete } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <AutoComplete label={en ? 'Find a project' : '搜索项目'} options={['Atlas', 'Aurora', 'Cloud', 'Studio']} />
}
