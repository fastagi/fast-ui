import { useEnglish } from '../locale'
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
  const copy = (text: string | Promise<string>) => { Promise.resolve(text).then(copyText).then(() => setState('done'), () => setState('failed')) }
  return [state, copy] as const
}

export function CopyButton({ text, label = '复制', done = '已复制', ...props }: Omit<ButtonProps, 'onClick' | 'children'> & { text: string | (() => string | Promise<string>); label?: string; done?: string }) {
  const en = useEnglish()
  const [state, copy] = useCopy()
  const name = en && state !== 'idle' ? state === 'done' ? 'Copied' : 'Copy failed' : state === 'done' ? done : state === 'failed' ? '复制失败' : en && label === '复制' ? 'Copy' : label
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={props.size === 'icon' ? name : undefined}
      icon={<CopyMark done={state === 'done'} className="size-3.5" />}
      onClick={() => copy(typeof text === 'string' ? text : text())}
      {...props}
    >
      {props.size === 'icon' ? null : <span aria-live="polite"><Roll>{name}</Roll></span>}
    </Button>
  )
}
