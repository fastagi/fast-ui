import { Example } from '../examples/empty-calendar'
import code from '../examples/empty-calendar.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'empty-calendar',
  name: 'EmptyCalendar',
  title: '空日历',
  summary: '用错层日历说明当前没有安排。',
  thumb: (en) => <div className="w-[254px]"><Example en={en} /></div>,
  render: (en) => <Example en={en} />,
  code,
})
