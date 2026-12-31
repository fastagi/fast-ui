import { RollingAmount } from '@/components/fastui/motion-signals'

export function Example({ en = false } = {}) {
  return (
    <RollingAmount
      label={en ? 'Tasks this month' : '本月任务量'}
      initial={1298}
      step={7}
      locale={en ? 'en-US' : 'zh-CN'}
      increase={en ? 'Add seven' : '增加七项'}
      decrease={en ? 'Remove seven' : '减少七项'}
    />
  )
}
