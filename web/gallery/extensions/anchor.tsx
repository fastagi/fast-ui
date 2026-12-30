import { Anchor } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Anchor
      label={en ? 'On this page' : '本页目录'}
      items={[
        { label: en ? 'Installation' : '安装', href: '#install' },
        { label: en ? 'When to use' : '适用场景', href: '#when-yes' },
        { label: en ? 'Usage rules' : '使用规则', href: '#rules' },
      ]}
    />
  )
}
