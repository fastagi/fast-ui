'use client'

import { useEffect, useRef, useState } from 'react'
import { OtpInput, type OtpStatus } from '@/components/kit/otp-input-clean'

const wrong = '000000'

export function OtpInputExample() {
  const [pairing, setPairing] = useState('K7')
  const [code, setCode] = useState('')
  const [resent, setResent] = useState(false)
  const [status, setStatus] = useState<OtpStatus>('idle')
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }
  const verify = (value: string) => {
    setResent(false)
    setStatus('verifying')
    later(() => {
      if (value === wrong) return setStatus('error')
      setStatus('success')
      later(() => { setCode(''); setStatus('idle') }, 3000)
    }, 1400)
  }

  return (
    <div className="grid w-[340px] max-w-full gap-6">
      <div data-snapshot-omit={code ? true : undefined}><OtpInput
        label="部署验证码"
        separator
        align="center"
        value={code}
        onChange={(next) => { setCode(next); if (status === 'error' && next) setStatus('idle') }}
        onComplete={verify}
        status={status}
        errorMessage="验证码不对，请重新输入。"
        successLabel="已验证，开始部署"
        onResend={() => {
          window.clearTimeout(timer.current)
          setCode('')
          setStatus('idle')
          setResent(true)
        }}
        resendIn={15}
      /></div>
      {resent && <p role="status" className="text-center text-sm">已模拟重新发送，请输入六位示例数字。</p>}
      <div data-snapshot-omit={pairing && pairing !== 'K7' ? true : undefined}><OtpInput label="设备配对码" length={4} numeric={false} align="center" value={pairing} onChange={setPairing} /></div>
      <OtpInput label="已停用的验证码" length={4} align="center" defaultValue="2048" disabled />
      <p className="m-0 text-center text-[12px] leading-4 opacity-60">输入 {wrong} 可以看到验证失败，其他数字都会通过。</p>
    </div>
  )
}
