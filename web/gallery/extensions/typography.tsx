import { Typography } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return (
    <Typography title={en ? 'Design guide' : '设计规范'}>
      {en ? 'Consistent spacing, color and feedback.' : '统一间距、颜色和操作反馈。'}
    </Typography>
  )
}
