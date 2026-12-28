'use client'

import { LogoCluster } from '@/components/kit/logo-cluster-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  return (
    <div className="w-full max-w-[440px]">
      <style>{`
        .kit-cluster .ui-lc-mid { opacity: 1; scale: 1 }
        .kit-cluster[data-shown] .ui-lc-mid { animation: none }
        .kit-cluster[data-shown] .ui-lc-bubble { animation-duration: 380ms }
      `}</style>
      <LogoCluster className="kit-cluster" label={en ? 'Tool logos expand around a central mark' : '工具标志从中心向外展开'} />
    </div>
  )
}
