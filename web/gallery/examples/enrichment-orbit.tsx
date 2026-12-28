'use client'

import { EnrichmentOrbit } from '@/components/kit/enrichment-orbit-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  return (
    <div className="w-full max-w-[440px]">
      <EnrichmentOrbit label={en ? 'Data from several sources converges on one record' : '汇集多个来源的数据'} />
    </div>
  )
}
