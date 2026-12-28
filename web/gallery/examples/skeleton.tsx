'use client'

import { Bug, FileText, RotateCcw, ScanSearch } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/fastui/button'
import { Loading, Skeleton } from '@/components/kit/skeleton-clean'

const chinese = [
  { title: '修复登录重试', note: '4 个文件，等待评审', time: '2 分钟前', icon: Bug, width: 84 },
  { title: '评审搜索接口改动', note: '发现 1 处风险', time: '18 分钟前', icon: ScanSearch, width: 112 },
  { title: '更新部署文档', note: '已合并到主分支', time: '1 小时前', icon: FileText, width: 84 },
]

export function SkeletonExample({ en = false }: { en?: boolean } = {}) {
  const runs = en ? [
    { title: 'Fix login retries', note: '4 files for review', time: '2m ago', icon: Bug, width: 94 },
    { title: 'Review search API', note: 'One risk found', time: '18m ago', icon: ScanSearch, width: 116 },
    { title: 'Update deploy docs', note: 'Merged to main', time: '1h ago', icon: FileText, width: 122 },
  ] : chinese
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2600)
    return () => clearTimeout(timer)
  }, [loading])

  const list = 'flex w-full flex-col gap-4'
  const row = 'flex min-h-10 items-center gap-2 sm:gap-3'
  return (
    <div className="flex w-[360px] max-w-full flex-col items-center gap-6 text-[13px] leading-5">
      {loading ? (
        <Loading label={en ? 'Loading run history' : '正在加载运行记录'} className={list}>
          {runs.map((run) => (
            <div key={run.title} className={row}>
              <Skeleton width={32} height={32} radius="50%" />
              <div className="min-w-0 flex-1">
                <Skeleton line={20} width={run.width} height={10} />
                <Skeleton line={20} width={run.width + 32} height={10} />
              </div>
              <Skeleton width={56} height={10} />
            </div>
          ))}
        </Loading>
      ) : (
        <div role="status" className={list}>
          {runs.map(({ icon: Icon, ...run }) => (
            <div key={run.title} className={row}>
              <span className="grid size-8 flex-none place-items-center rounded-full bg-[var(--fu-fill)]"><Icon aria-hidden className="size-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{run.title}</p>
                <p className="truncate text-[var(--fu-ink-2)]">{run.note}</p>
              </div>
              <span className="flex-none text-[var(--fu-ink-3)]">{run.time}</span>
            </div>
          ))}
        </div>
      )}
      <Button size="sm" variant="secondary" icon={<RotateCcw />} aria-disabled={loading} onClick={() => { if (!loading) setLoading(true) }}>{en ? 'Reload' : '重新加载'}</Button>
    </div>
  )
}
