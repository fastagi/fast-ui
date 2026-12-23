import { Check, Plug } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { Spinner } from '@/components/affectui/spinner-clean'
import { defineOriginal } from '../originals'

const steps = ['拉取代码', '安装依赖', '运行测试']

function Demo() {
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => setBusy(false), 2400)
    return () => clearTimeout(id)
  }, [busy])

  useEffect(() => {
    const id = setTimeout(() => setStep((s) => (s + 1) % (steps.length + 1)), 2200)
    return () => clearTimeout(id)
  }, [step])

  return (
    <div className="flex flex-col items-center gap-7">
      <div className="flex items-center gap-6">
        <Spinner size={12} label="正在检查" />
        <Spinner label="正在检查" />
        <Spinner size={20} label="正在检查" />
        <Spinner size={28} label="正在检查" />
        <Spinner size={20} label="正在部署" className="text-blue-600" />
      </div>
      <Button variant="secondary" icon={busy ? <Spinner /> : <Plug />} aria-disabled={busy || undefined} onClick={() => setBusy(true)}>
        {busy ? '正在连接' : '连接仓库'}
      </Button>
      <ul className="grid gap-2 text-[13px]">
        {steps.map((name, i) => (
          <li key={name} className="flex items-center gap-2" style={{ opacity: i > step ? 0.4 : 1 }}>
            <span className="grid size-4 place-items-center">
              {i < step ? <Check size={14} /> : i === step ? <Spinner /> : <span className="size-1 rounded-full bg-current" />}
            </span>
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default defineOriginal({
  slug: 'spinner',
  name: 'Spinner',
  title: '加载圈',
  summary: '一段转动的小弧线，表示某件事正在进行，大小任意，颜色跟随文字。',
  render: () => <Demo />,
  code: `import { Spinner } from '@/components/affectui/spinner-clean'

export function Example() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {/* 旁边有文字时不用写 label */}
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <Spinner />
        正在运行测试
      </span>
      {/* 单独出现时写上 label，读屏软件会念出来 */}
      <Spinner size={20} label="正在部署" />
    </div>
  )
}`,
})
