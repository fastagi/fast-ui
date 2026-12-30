import { Descriptions } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return (
    <Descriptions
      items={{
        [en ? 'Project' : '项目']: 'Atlas',
        [en ? 'Branch' : '分支']: 'main',
        [en ? 'Version' : '版本']: '2.8.1',
      }}
    />
  )
}
