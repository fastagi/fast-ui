import { Orbit } from 'lucide-react'
import { Example } from '../examples/model-orbit'
import code from '../examples/model-orbit.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'model-orbit',
  name: 'ModelOrbit',
  title: '模型环形列表',
  summary: '拖动模型环查看不同提供方。',
  thumb: (en, playing) => playing ? <Example en={en} /> : (
    <div className="grid w-full justify-items-center gap-3 text-center text-sm text-[var(--fu-ink-2)]">
      <Orbit size={56} strokeWidth={1.1} aria-hidden />
      {en ? 'Drag to rotate' : '拖动查看模型'}
    </div>
  ),
  render: (en) => <Example en={en} />,
  code,
})
