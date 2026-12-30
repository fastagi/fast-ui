import { SideSheet } from '@/components/fastui/layers'
import { Switch } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <SideSheet
      label={en ? 'Details' : '查看详情'}
      title={en ? 'Project settings' : '项目设置'}
      closeLabel={en ? 'Close' : '关闭'}
    >
      <Switch label={en ? 'Auto-save' : '自动保存'} defaultChecked />
    </SideSheet>
  )
}
