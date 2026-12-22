import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button, type ButtonProps } from '@/components/fastui/button'

export function CopyButton({ text, label = '复制', done = '已复制', ...props }: Omit<ButtonProps, 'onClick' | 'children'> & { text: string; label?: string; done?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), 1600)
    return () => clearTimeout(timer)
  }, [state])
  const name = state === 'done' ? done : state === 'failed' ? '复制失败' : label
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={props.size === 'icon' ? name : undefined}
      icon={state === 'done' ? <Check aria-hidden className="fu-draw size-4" /> : <Copy aria-hidden className="size-4" />}
      onClick={() => navigator.clipboard.writeText(text).then(() => setState('done'), () => setState('failed'))}
      {...props}
    >
      {props.size === 'icon' ? null : <span aria-live="polite">{name}</span>}
    </Button>
  )
}
