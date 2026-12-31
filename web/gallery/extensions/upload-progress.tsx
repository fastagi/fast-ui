import { useState, useEffect } from 'react'
import { UploadProgress } from '@/components/fastui/motion-signals'

export function Example({ en = false } = {}) {
  const [value, set] = useState(0)
  const [state, change] = useState<'ready' | 'sending' | 'cancelled' | 'complete'>('ready')
  useEffect(() => {
    if (state !== 'sending') return
    if (value >= 100) {
      change('complete')
      return
    }
    const timer = setTimeout(() => set((v) => Math.min(100, v + (v < 60 ? 7 : 4))), 160)
    return () => clearTimeout(timer)
  }, [value, state])
  return (
    <UploadProgress
      name="Design.fig"
      state={state}
      progress={value}
      labels={
        en
          ? {
              ready: '3.8 MB · Simulation',
              sending: 'Simulating…',
              cancelled: 'Cancelled',
              complete: 'Simulation complete',
              failed: 'Failed',
              start: 'Start upload demo',
              cancel: 'Cancel',
              retry: 'Replay',
            }
          : {
              ready: '3.8 MB · 本地演示',
              sending: '模拟上传中',
              cancelled: '已取消',
              complete: '模拟完成',
              failed: '上传失败',
              start: '模拟上传',
              cancel: '取消上传',
              retry: '重新演示',
            }
      }
      onStart={() => {
        set(0)
        change('sending')
      }}
      onCancel={() => {
        set(0)
        change('cancelled')
      }}
    />
  )
}
