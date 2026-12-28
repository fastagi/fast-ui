import { ColorPicker } from '@/components/kit/color-picker-clean'
import { defineKit } from '../kit'
import { ColorPickerExample, presets } from '../examples/color-picker'
import code from '../examples/color-picker.tsx?raw'

export default defineKit({
  slug: 'color-picker',
  name: 'ColorPicker',
  title: '颜色选择',
  summary: '点色块打开取色面板，可以拖动、输入色值或选预设颜色，面板也能直接放进页面。',
  thumb: () => <div className="flex items-center gap-3"><ColorPicker label="标签颜色" defaultValue="#526eda" presets={presets} /><ColorPicker label="标记颜色" defaultValue="#16997e" presets={presets} /></div>,
  render: () => <ColorPickerExample />,
  code,
})
