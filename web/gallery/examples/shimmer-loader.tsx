'use client'

import { ShimmerText, Skeleton } from '@/components/kit/shimmer-loader-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  return <div role="status" className="grid w-full max-w-[280px] gap-3">
    <div className="flex items-center gap-3"><Skeleton width={32} height={32} circle /><ShimmerText>{en ? 'Preparing review notes' : '正在整理审查记录'}</ShimmerText></div>
    <Skeleton width="100%" height={12} />
    <Skeleton width="70%" height={12} />
  </div>
}
