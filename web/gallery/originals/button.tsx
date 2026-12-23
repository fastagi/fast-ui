import { ArrowRight, Copy, Plus, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [busy, setBusy] = useState(false)
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-2">
        <Button loading={busy} onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 2000) }}>{busy ? '正在保存' : '保存修改'}</Button>
        <Button variant="secondary">查看详情</Button>
        <Button variant="ghost">取消</Button>
        <Button variant="destructive" icon={<Trash2 />}>删除</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="secondary" icon={<Plus />}>添加</Button>
        <Button iconRight={<ArrowRight />}>继续</Button>
        <Button variant="secondary" icon={<Copy />} aria-label="复制" />
        <Button size="lg" variant="secondary" icon={<Upload />}>上传文件</Button>
        <Button variant="secondary" disabled>不可用</Button>
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'button',
  name: 'Button',
  title: '按钮',
  summary: '主按钮、白底、文字和删除四种样式，三种高度，加载时文字上有一道光扫过。',
  render: () => <Demo />,
  code: `import { Button } from '@/components/affectui/button-clean'

export function Example() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button>保存修改</Button>
      <Button variant="secondary">查看详情</Button>
      <Button variant="ghost">取消</Button>
      <Button variant="destructive">删除</Button>
    </div>
  )
}`,
})
