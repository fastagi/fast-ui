import { Sidebar } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Sidebar
      label={en ? 'Workspace' : '工作区'}
      items={[{ name: en ? 'Overview' : '概览' }, { name: en ? 'Project' : '项目', children: ['Studio', 'Cloud'] }]}
    />
  )
}
