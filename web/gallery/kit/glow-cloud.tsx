import { GlowCloud } from '@/components/kit/glow-cloud-kit'
import { Example } from '../examples/glow-cloud'
import code from '../examples/glow-cloud.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'glow-cloud',
  name: 'GlowCloud',
  title: '发光云朵',
  summary: '观察光晕随指针变化的浮层插画。',
  thumb: (en) => <div className="w-[184px] overflow-hidden rounded-xl"><GlowCloud color="orange" followPointer={false} label={en ? 'Glowing cloud' : '发光云朵'} /></div>,
  render: (en) => <Example en={en} />,
  code,
})
