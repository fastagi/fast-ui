'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { FrostCloud } from '@/components/kit/frost-cloud-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [warm, setWarm] = useState(false)
  const [sky, setSky] = useState(true)
  const [follow, setFollow] = useState(true)
  return (
    <div className="grid w-full max-w-[380px] gap-4">
      <div className="overflow-hidden rounded-[var(--fu-r-card,16px)] bg-neutral-100 shadow-sm dark:bg-neutral-800">
        <FrostCloud color={warm ? 'orange' : 'blue'} background={sky} followPointer={follow}
          label={en ? 'Frosted cloud' : '磨砂云朵'} />
      </div>
      <div role="group" aria-label={en ? 'Appearance' : '外观'} className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="secondary" aria-pressed={warm} onClick={() => setWarm(!warm)}>{en ? 'Warm' : '暖色'}</Button>
        <Button size="sm" variant="secondary" aria-pressed={sky} onClick={() => setSky(!sky)}>{en ? 'Sky' : '天空'}</Button>
        <Button size="sm" variant="secondary" aria-pressed={follow} onClick={() => setFollow(!follow)}>{en ? 'Follow' : '跟随'}</Button>
      </div>
    </div>
  )
}
