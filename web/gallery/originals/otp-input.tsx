import { useEffect, useRef, useState } from 'react'
import { OtpInput, type OtpStatus } from '@/components/affectui/otp-input-clean'
import { defineOriginal } from '../originals'

const wrong = '000000'

function Demo() {
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<OtpStatus>('idle')
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }
  const verify = (value: string) => {
    setStatus('verifying')
    later(() => {
      if (value === wrong) return setStatus('error')
      setStatus('success')
      later(() => { setCode(''); setStatus('idle') }, 3000)
    }, 1400)
  }

  return (
    <div className="grid w-[340px] max-w-full gap-6">
      <OtpInput
        label="部署验证码"
        separator
        align="center"
        value={code}
        onChange={(next) => { setCode(next); if (status === 'error' && next) setStatus('idle') }}
        onComplete={verify}
        status={status}
        errorMessage="验证码不对，请重新输入。"
        successLabel="已验证，开始部署"
        onResend={() => {}}
        resendIn={15}
      />
      <OtpInput label="设备配对码" length={4} numeric={false} align="center" defaultValue="K7" />
      <OtpInput label="已停用的验证码" length={4} align="center" defaultValue="2048" disabled />
      <p className="m-0 text-center text-[12px] leading-4 opacity-60">输入 {wrong} 可以看到验证失败，其他数字都会通过。</p>
    </div>
  )
}

export default defineOriginal({
  slug: 'otp-input',
  name: 'OtpInput',
  title: '验证码输入框',
  summary: '分格输入一次性验证码，支持粘贴和短信自动填充，并显示验证中、出错和通过。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { OtpInput, type OtpStatus } from '@/components/affectui/otp-input-clean'

export function Example() {
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<OtpStatus>('idle')

  // 换成你自己的验证接口
  function verify(value: string) {
    setStatus('verifying')
    setTimeout(() => setStatus(value === '000000' ? 'error' : 'success'), 1400)
  }

  return (
    <div style={{ width: 340 }}>
      <OtpInput
        label="部署验证码"
        separator
        value={code}
        onChange={(next) => {
          setCode(next)
          if (status === 'error' && next) setStatus('idle')
        }}
        onComplete={verify}
        status={status}
        errorMessage="验证码不对，请重新输入。"
        successLabel="已验证"
        onResend={() => console.log('重新发送')}
        resendIn={30}
      />
    </div>
  )
}`,
})
