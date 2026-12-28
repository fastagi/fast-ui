'use client'

import { Check, Plug } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Spinner } from '@/components/kit/spinner-clean'

export function SpinnerExample({ en = false }: { en?: boolean } = {}) {
  const steps = en ? ['Fetch source', 'Install dependencies', 'Run tests'] : ['拉取代码', '安装依赖', '运行测试']
  const busyDuration = 1100
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const busy = started && step < steps.length

  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => setStep((s) => s + 1), busyDuration)
    return () => clearTimeout(id)
  }, [busy, step])

  return (
    <div className="flex flex-col items-center gap-7">
      <div role="img" aria-label={en ? 'Five spinner sizes and colors' : '五种加载大小与颜色示例'} className="flex items-center gap-6">
        <Spinner size={12} />
        <Spinner />
        <Spinner size={20} />
        <Spinner size={28} />
        <Spinner size={20} className="text-[var(--fu-primary)]" />
      </div>
      <Button variant="secondary" icon={busy ? <Spinner /> : <Plug />} aria-disabled={busy || undefined} onClick={() => { if (!busy) { setStep(0); setStarted(true) } }}>
        {busy ? steps[step] : started ? (en ? 'Run again' : '再次运行') : (en ? 'Check repository' : '检查仓库')}
      </Button>
      <ul aria-live="polite" className="grid gap-2 text-[13px]">
        {steps.map((name, i) => (
          <li key={name} className="flex items-center gap-2" aria-current={busy && i === step ? 'step' : undefined}>
            <span className="grid size-4 place-items-center">
              {i < step ? <Check size={14} /> : busy && i === step ? <Spinner /> : <span className="size-1 rounded-full bg-current" />}
            </span>
            {name}{i < step && <span className="sr-only">{en ? 'Complete' : '完成'}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
