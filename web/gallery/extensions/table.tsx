import { Table } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return (
    <Table
      caption={en ? 'Build history' : '构建记录'}
      selectable
      columns={[
        { key: 'id', title: en ? 'Project' : '项目' },
        { key: 'branch', title: en ? 'Branch' : '分支' },
        { key: 'count', title: en ? 'Passed' : '通过', numeric: true },
      ]}
      rows={[
        { id: 'Studio', branch: 'main', count: 12 },
        { id: 'Cloud', branch: 'beta', count: 8 },
        { id: 'Atlas', branch: 'main', count: 24 },
      ]}
    />
  )
}
