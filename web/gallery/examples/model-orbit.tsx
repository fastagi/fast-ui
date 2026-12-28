'use client'

import { useLayoutEffect, useRef } from 'react'
import { ModelOrbit } from '@/components/kit/model-orbit-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const frame = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    frame.current?.querySelector('[role="img"]')?.setAttribute('aria-label',
      en ? 'Model providers. Drag or use arrow keys to rotate.' : '模型环，可拖动或按左右方向键旋转')
  }, [en])
  return (
    <div ref={frame} className="w-full max-w-[520px]">
      <ModelOrbit label={en ? 'Model providers around a central hub' : '模型环，聚焦后用左右方向键旋转'} labels />
      <p className="mt-2 text-center text-sm text-[var(--fu-ink-2)]">{en ? 'Model providers around a central hub' : '模型环，聚焦后用左右方向键旋转'}</p>
    </div>
  )
}
