import { FrostCloud } from '@/components/kit/frost-cloud-kit'
import { Example } from '../examples/frost-cloud'
import code from '../examples/frost-cloud.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'frost-cloud',
  name: 'FrostCloud',
  title: '磨砂云朵',
  summary: '移动指针，观察磨砂表面的折射与层次。',
  thumb: (en) => <div className="w-[184px] overflow-hidden rounded-xl"><FrostCloud color="blue" followPointer={false} label={en ? 'Frosted cloud' : '磨砂云朵'} /></div>,
  render: (en) => <Example en={en} />,
  code,
})
