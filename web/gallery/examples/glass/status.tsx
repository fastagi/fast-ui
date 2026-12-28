import { GlassBackdrop, type GlassBackdropTone, GlassStatus } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  return <GlassBackdrop tone={tone}>
    <div className="grid grid-cols-2 justify-items-center gap-3">
      <GlassStatus>{en ? 'Running' : '运行中'}</GlassStatus>
      <GlassStatus tone="success">{en ? 'Done' : '已完成'}</GlassStatus>
      <GlassStatus tone="warning">{en ? 'Review' : '待确认'}</GlassStatus>
      <GlassStatus tone="danger">{en ? 'Failed' : '未通过'}</GlassStatus>
    </div>
  </GlassBackdrop>
}
