import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { PairDevice, type PairDeviceState } from '@/components/fastui/pair-device'
import { defineDoc } from '../doc'

const nextCode = () => Array.from({ length: 6 }, () => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 31)]).join('')

function PairDemo({ status: initial, code: firstCode, seconds, deviceName }: { status: PairDeviceState; code: string; seconds: number; deviceName: string }) {
  const [status, setStatus] = useState(initial)
  const [code, setCode] = useState(firstCode)
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + seconds * 1000)
  const [expired, setExpired] = useState(seconds <= 0)
  useEffect(() => {
    if (status !== 'waiting') return
    const delay = expiresAt - Date.now()
    setExpired(delay <= 0)
    if (delay <= 0) return
    const timeout = setTimeout(() => setExpired(true), delay)
    return () => clearTimeout(timeout)
  }, [expiresAt, status])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const refresh = () => {
    setStatus('loading')
    timer.current = setTimeout(() => {
      setCode(nextCode())
      setExpiresAt(Date.now() + Math.max(seconds, 10) * 1000)
      setStatus('waiting')
    }, 800)
  }
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <PairDevice status={status} code={code} expiresAt={expiresAt} deviceName={deviceName} onRefresh={refresh} />
      {status === 'waiting' && code.trim() && !expired && <Button variant="ghost" size="sm" onClick={() => Date.now() < expiresAt && setStatus('connected')}>模拟设备连上</Button>}
      {status === 'connected' && <Button variant="ghost" size="sm" onClick={refresh}>再配一台</Button>}
    </div>
  )
}

export default defineDoc({
  slug: 'pair-device',
  restartOn: ['status', 'code', 'seconds'],
  source: 'pair-device',
  summary: '在新设备上输入这组码就能连上。过期了可以换一组。',
  controls: {
    status: { type: 'select', label: '状态', default: 'waiting', options: [{ value: 'waiting', label: '等待连接' }, { value: 'loading', label: '正在生成' }, { value: 'connected', label: '已连接' }, { value: 'failed', label: '生成失败' }] },
    code: { type: 'text', label: '配对码', default: 'K7M2QX' },
    seconds: { type: 'number', label: '有效秒数', default: 540, min: 0, max: 900, step: 5 },
    deviceName: { type: 'text', label: '连上的设备', default: 'studio-mini' },
  },
  render: (v) => <PairDemo {...v} />,
  code: ({ status, code, seconds, deviceName }) => `import { useState } from 'react'
import { PairDevice, type PairDeviceState } from '@/components/fastui/pair-device'

// 换成你的接口：申请一组新的配对码
async function requestCode() {
  return { code: ${JSON.stringify(code)}, expiresAt: Date.now() + ${seconds} * 1000 }
}

export function Example() {
  // 设备连上后，由你的推送或轮询改成 connected
  const [status, setStatus] = useState<PairDeviceState>('${status}')
  const [pairing, setPairing] = useState(() => ({ code: ${JSON.stringify(code)}, expiresAt: Date.now() + ${seconds} * 1000 }))

  async function refresh() {
    setStatus('loading')
    try {
      setPairing(await requestCode())
      setStatus('waiting')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <PairDevice
      status={status}
      code={pairing.code}
      expiresAt={pairing.expiresAt}
      deviceName=${/["\n\\{}]/.test(deviceName) ? `{${JSON.stringify(deviceName)}}` : `"${deviceName}"`}
      onRefresh={refresh}
    />
  )
}`,
  examples: [
    {
      title: '分成两段的码',
      note: '码里的短横线会显示成分隔，复制时原样带上。',
      render: () => <PairDevice status="waiting" code="K7M-2QX" onRefresh={() => {}} />,
      code: `import { PairDevice } from '@/components/fastui/pair-device'

function refreshCode() {
  // 向服务端要一组新的码
}

export function GroupedCode() {
  return <PairDevice status="waiting" code="K7M-2QX" onRefresh={refreshCode} />
}`,
    },
  ],
  api: [{ component: 'PairDevice', props: [
    { name: 'status', type: "'loading' | 'waiting' | 'connected' | 'failed'", description: '配对进行到哪了。过期不用传，组件按 expiresAt 判断。' },
    { name: 'code', type: 'string', default: "''", description: '要输入的码。短横线显示成分隔。' },
    { name: 'expiresAt', type: 'Date | number | string', description: '过期时间。不传就不显示倒计时。' },
    { name: 'deviceName', type: 'string', description: '连上的设备名。' },
    { name: 'onRefresh', type: '() => void', description: '过期或失败后点按钮时触发，去要一组新的码。' },
  ] }],
  whenToUse: ['把一台新电脑或服务器接进来', '授权被撤销后重新配对'],
  whenNot: ['登录验证码，用 Field', '设备已经连上，看状态用 DeviceStatus'],
  keyboard: [{ keys: 'Enter / 空格', action: '复制配对码，过期后换一组' }],
  forAgents: ['expiresAt 用服务端给的时间，不要在前端自己算', '不要自己写倒计时，也不要加 expired 状态', 'onRefresh 里先把 status 设为 loading，失败设为 failed', '设备连上后把 status 设为 connected，并传 deviceName', '配对码只用一次，不要写进日志或网址'],
})
