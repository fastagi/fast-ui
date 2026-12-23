import { useEffect, useState } from 'react'
import { Button, type ButtonProps } from '@/components/fastui/button'
import { CopyMark, Roll, copyText } from '@/components/fastui/motion'

export function useCopy() {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), 1600)
    return () => clearTimeout(timer)
  }, [state])
  const copy = (text: string) => { copyText(text).then(() => setState('done'), () => setState('failed')) }
  return [state, copy] as const
}

export function CopyButton({ text, label = '复制', done = '已复制', ...props }: Omit<ButtonProps, 'onClick' | 'children'> & { text: string; label?: string; done?: string }) {
  const [state, copy] = useCopy()
  const name = state === 'done' ? done : state === 'failed' ? '复制失败' : label
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={props.size === 'icon' ? name : undefined}
      icon={<CopyMark done={state === 'done'} className="size-3.5" />}
      onClick={() => copy(text)}
      {...props}
    >
      {props.size === 'icon' ? null : <span aria-live="polite"><Roll>{name}</Roll></span>}
    </Button>
  )
}
