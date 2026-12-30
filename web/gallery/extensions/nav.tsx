import { Nav } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Nav
      label={en ? 'Workspace' : '工作区'}
      items={[
        { name: en ? 'Overview' : '概览' },
        { name: en ? 'Inbox' : '收件箱' },
        { name: en ? 'Project' : '项目', children: ['Studio', 'Cloud'] },
      ]}
    />
  )
}
