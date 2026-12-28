import { Kbd } from '@/components/kit/kbd-clean'
import { defineKit } from '../kit'
import { KbdExample, shortcuts } from '../examples/kbd'
import code from '../examples/kbd.tsx?raw'

export default defineKit({
  slug: 'kbd',
  name: 'Kbd',
  title: '快捷键',
  summary: '显示一个按键或一组快捷键，自动区分 Mac 和其他系统的写法。',
  thumb: () => <div className="grid w-[220px] gap-4 text-[13px]">{shortcuts.slice(0, 3).map(([label, keys]) => <div key={label} className="flex items-center justify-between">{label}<Kbd size="md" platform="mac" keys={keys} /></div>)}</div>,
  render: () => <KbdExample />,
  code,
})
