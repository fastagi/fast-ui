import { Switch } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <div className="fu-stack">
      <Switch label={en ? 'Auto-save' : '自动保存'} defaultChecked />
      <Switch label={en ? 'Desktop notifications' : '桌面通知'} />
      <Switch label={en ? 'Shared settings' : '共享设置'} disabled />
    </div>
  )
}
