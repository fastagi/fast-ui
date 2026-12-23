import { useState } from 'react'
import { Avatar } from '@/components/affectui/avatar-clean'
import { ColorPicker, ColorPickerPanel } from '@/components/affectui/color-picker-clean'
import { defineOriginal } from '../originals'

const presets = [
  { value: '#0190fe', label: '蓝色' },
  { value: '#13b3a0', label: '青色' },
  { value: '#5fc88a', label: '绿色' },
  { value: '#e8b000', label: '琥珀色' },
  { value: '#f04438', label: '红色' },
  { value: '#a651f0', label: '紫色' },
]

function Demo() {
  const [color, setColor] = useState('#a651f0')
  return (
    <div className="flex max-w-full flex-wrap items-start justify-center gap-10">
      <div className="flex flex-col gap-4 text-[13px]">
        <div className="flex items-center gap-3">
          <Avatar kind="agent" seed="review" name="审查智能体" color={color} working />
          <ColorPicker label="智能体颜色" value={color} onValueChange={setColor} presets={presets} />
        </div>
        <div className="flex items-center gap-3">
          <ColorPicker size="sm" label="标签颜色" defaultValue="#13b3a0" presets={presets} />
          <ColorPicker size="sm" label="状态颜色" defaultValue="#e8b000" showValue={false} />
        </div>
        <div className="flex items-center gap-3">
          <ColorPicker label="高亮颜色" defaultValue="#f0443899" alpha />
          <ColorPicker label="系统颜色" defaultValue="#8f8f8f" disabled />
        </div>
      </div>
      <ColorPickerPanel aria-label="主题颜色" defaultValue="#0190fecc" alpha presets={presets} />
    </div>
  )
}

export default defineOriginal({
  slug: 'color-picker',
  name: 'ColorPicker',
  title: '颜色选择',
  summary: '点色块打开取色面板，可以拖动、输入色值或选预设颜色，面板也能直接放进页面。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { ColorPicker } from '@/components/affectui/color-picker-clean'

const presets = [
  { value: '#0190fe', label: '蓝色' },
  { value: '#13b3a0', label: '青色' },
  { value: '#e8b000', label: '琥珀色' },
  { value: '#a651f0', label: '紫色' },
]

export function Example() {
  const [color, setColor] = useState('#0190fe')
  return <ColorPicker label="智能体颜色" value={color} onValueChange={setColor} presets={presets} />
}`,
})
