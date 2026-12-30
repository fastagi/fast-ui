import { Breadcrumb } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Breadcrumb
      label={en ? 'Path' : '路径'}
      items={[
        { label: en ? 'Home' : '首页', href: '/' },
        { label: en ? 'Design guide' : '设计规范', href: '/spec' },
        { label: en ? 'Breadcrumb' : '面包屑', href: '/components/breadcrumb' },
      ]}
    />
  )
}
