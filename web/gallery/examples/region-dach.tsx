'use client'

import { useState } from 'react'
import { RegionDach, type Region } from '@/components/kit/region-dach-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [region, setRegion] = useState<Region>('dach')
  const labels = en
    ? { dach: 'DACH', us: 'United States', cn: 'China', in: 'India', br: 'Brazil', jp: 'Japan' }
    : { dach: '德奥瑞', us: '美国', cn: '中国', in: '印度', br: '巴西', jp: '日本' }
  return (
    <div className="grid w-full max-w-[440px] gap-3">
      <RegionDach region={region} showSwitcher={false} label={labels[region]} />
      <label className="mx-auto flex items-center gap-3 text-sm">
        {en ? 'Region' : '地区'}
        <select value={region} onChange={(event) => setRegion(event.target.value as Region)}
          className="min-h-9 rounded-lg border border-[var(--fu-line)] bg-[var(--fu-surface)] px-3 text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-11">
          {Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
    </div>
  )
}
