'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { ModelWheel, defaultModels } from '@/components/kit/model-wheel-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [staticView, setStaticView] = useState(false)
  const label = en ? 'Model providers' : '模型提供方'
  return (
    <div className="grid w-full max-w-[440px] justify-items-center gap-3">
      {staticView ? (
        <ul aria-label={label} className="grid min-h-[308px] w-full grid-cols-2 content-center gap-3">
          {defaultModels.map((model) => <li key={model.name} className="flex items-center gap-2 text-sm">
            <svg width="18" height="18" aria-hidden viewBox={model.viewBox} fill={model.color}><path d={model.d} /></svg>
            {model.name}
          </li>)}
        </ul>
      ) : <ModelWheel hold={3400} label={label} />}
      <Button size="sm" variant="secondary" aria-pressed={staticView} onClick={() => setStaticView(!staticView)}>
        {en ? 'List view' : '列表视图'}
      </Button>
    </div>
  )
}
