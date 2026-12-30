import { InputGroup } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <InputGroup aria-label={en ? 'Domain' : '域名'} prefix="https://" defaultValue="studio" suffix=".dev" />
}
