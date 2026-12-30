import { CheckboxGroup } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <CheckboxGroup
      label={en ? 'Notifications' : '通知渠道'}
      items={[en ? 'Email' : '邮件', en ? 'Desktop' : '桌面', en ? 'SMS' : '短信']}
      disabled={[en ? 'SMS' : '短信']}
    />
  )
}
