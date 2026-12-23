import { Bug, FileText, RotateCcw, ScanSearch } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { Loading, Skeleton } from '@/components/affectui/skeleton-clean'
import { defineOriginal } from '../originals'

const runs = [
  { title: '修复登录重试', note: '4 个文件，等待评审', time: '2 分钟前', icon: Bug, width: 84 },
  { title: '评审搜索接口改动', note: '发现 1 处风险', time: '18 分钟前', icon: ScanSearch, width: 112 },
  { title: '更新部署文档', note: '已合并到主分支', time: '1 小时前', icon: FileText, width: 84 },
]

function Demo() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2600)
    return () => clearTimeout(timer)
  }, [loading])

  const list = 'flex w-full flex-col gap-4'
  const row = 'flex items-center gap-3'
  return (
    <div className="flex w-[360px] max-w-full flex-col items-center gap-6 text-[13px] leading-5">
      {loading ? (
        <Loading label="正在加载运行记录" className={list}>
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
        <div className={list}>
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
      <Button size="sm" variant="secondary" icon={<RotateCcw />} disabled={loading} onClick={() => setLoading(true)}>重新加载</Button>
    </div>
  )
}

export default defineOriginal({
  slug: 'skeleton',
  name: 'Skeleton',
  title: '骨架屏',
  summary: '内容加载时先用同样大小的灰块占位，数据到了再换上，页面不会跳动。',
  render: () => <Demo />,
  code: `import { Loading, Skeleton } from '@/components/affectui/skeleton-clean'

export function Example({ runs }: { runs?: string[] }) {
  if (!runs) {
    return (
      <Loading label="正在加载运行记录" style={{ width: 320 }}>
        {[180, 132, 156].map((width) => (
          <div key={width} style={{ display: 'flex', alignItems: 'center', gap: 12, height: 40 }}>
            <Skeleton width={24} height={24} radius="50%" />
            <Skeleton line={20} width={width} height={10} />
          </div>
        ))}
      </Loading>
    )
  }
  return (
    <div style={{ width: 320 }}>
      {runs.map((run) => <div key={run} style={{ lineHeight: '40px' }}>{run}</div>)}
    </div>
  )
}`,
})
