import { Separator } from '@/components/affectui/separator-clean'
import { defineOriginal } from '../originals'

export default defineOriginal({
  slug: 'separator',
  name: 'Separator',
  title: '分隔线',
  summary: '用一条细线分开内容，可以横放、竖放，也可以在中间写一个短词。',
  render: () => (
    <div className="flex w-[360px] max-w-full flex-col gap-4 text-[13px] leading-5">
      <div className="flex items-center gap-3">
        <span>12 次运行</span>
        <Separator orientation="vertical" />
        <span>1 次失败</span>
        <Separator orientation="vertical" />
        <span>平均 4 分钟</span>
      </div>
      <Separator />
      <p>登录重试已修复，等待评审</p>
      <Separator label="今天" />
      <p>搜索接口已发布到预览环境</p>
      <Separator label="更早" decorative={false} />
      <p>部署文档已更新</p>
    </div>
  ),
  code: `import { Separator } from '@/components/affectui/separator-clean'

export function Example() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span>12 次运行</span>
        <Separator orientation="vertical" />
        <span>1 次失败</span>
      </div>
      <Separator />
      <p>登录重试已修复，等待评审</p>
      <Separator label="更早" decorative={false} />
      <p>部署文档已更新</p>
    </div>
  )
}`,
})
