import { Plus } from 'lucide-react'
import { Button } from '@/components/kit/button-clean'
import { defineKit } from '../kit'
import { ButtonExample } from '../examples/button'
import code from '../examples/button.tsx?raw'

export default defineKit({
  slug: 'button',
  name: 'Button',
  title: '按钮',
  summary: '主按钮、白底、文字和删除四种样式，三种高度，加载时文字上有一道光扫过。',
  thumb: () => <div className="flex items-center gap-3"><Button size="lg" icon={<Plus />}>新建任务</Button><Button size="lg" variant="secondary">查看详情</Button></div>,
  render: () => <ButtonExample />,
  code,
})
