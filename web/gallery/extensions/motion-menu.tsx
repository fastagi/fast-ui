import { useState } from 'react'
import { MotionMenu } from '@/components/fastui/motion-navigation'
import { MotionIcon } from '@/components/fastui/motion-icons'

export function Example({ en = false } = {}) {
  const [value, set] = useState('mail')
  return (
    <MotionMenu
      label={en ? 'Delivery' : '通知方式'}
      value={value}
      onChange={set}
      items={[
        { id: 'mail', icon: <MotionIcon name="mail" />, label: en ? 'Email' : '邮件通知' },
        { id: 'bell', icon: <MotionIcon name="bell" />, label: en ? 'Desktop' : '桌面提醒' },
        { id: 'more', icon: <MotionIcon name="more" />, label: en ? 'Digest' : '每周摘要' },
      ]}
    />
  )
}
