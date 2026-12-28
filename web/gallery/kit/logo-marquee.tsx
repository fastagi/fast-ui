import { Example } from '../examples/logo-marquee'
import code from '../examples/logo-marquee.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'logo-marquee',
  name: 'LogoMarquee',
  title: '图标走马灯',
  summary: '横向浏览示例工具，移入暂停，移出继续。',
  render: (en) => <Example en={en} />,
  code,
})
