import { UserGuide } from '@/components/fastui/layers'

export function Example({ en = false } = {}) {
  return (
    <UserGuide
      label={en ? 'Get started' : '快速开始'}
      done={en ? 'Done' : '完成'}
      steps={[en ? 'Choose a theme' : '选择主题', en ? 'Adjust corners' : '调整圆角', en ? 'Copy code' : '复制代码']}
    />
  )
}
