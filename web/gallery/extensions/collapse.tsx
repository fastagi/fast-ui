import { Collapse } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Collapse
      items={{ [en ? 'Deliverables' : '交付范围']: '组件与设计规范', [en ? 'Review log' : '验收记录']: '24 / 24' }}
    />
  )
}
