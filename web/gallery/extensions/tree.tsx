import { Tree } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <Tree
      label={en ? 'Workspace files' : '工作区文件'}
      items={[
        {
          label: 'studio',
          children: [
            { label: 'src', children: [{ label: 'app.tsx' }, { label: 'tokens.css' }] },
            { label: 'README.md' },
          ],
        },
      ]}
    />
  )
}
