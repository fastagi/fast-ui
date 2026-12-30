import { PinCode } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return <PinCode label={en ? 'Verification code' : '验证码'} length={6} />
}
