import { defineKit } from '../kit'
import { OtpInputExample } from '../examples/otp-input'
import code from '../examples/otp-input.tsx?raw'

export default defineKit({
  slug: 'otp-input',
  name: 'OtpInput',
  title: '验证码输入框',
  summary: '分格输入一次性验证码，支持粘贴和短信自动填充，并显示验证中、出错和通过。',
  render: () => <OtpInputExample />,
  code,
})
