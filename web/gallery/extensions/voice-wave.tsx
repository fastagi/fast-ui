import { useEffect, useState } from 'react'
import { VoiceWave } from '@/components/fastui/motion-signals'

const samples = [
  0.12, 0.27, 0.39, 0.2, 0.47, 0.74, 0.92, 0.57, 0.36, 0.53, 0.78, 0.28, 0.14, 0.27, 0.48, 0.38, 0.16, 0.24, 0.46, 0.56,
  0.42, 0.3, 0.56, 0.92, 0.83, 0.68, 0.39, 0.57, 0.28, 0.32, 0.5, 0.34, 0.18, 0.28, 0.4, 0.19, 0.09,
]
export function Example({ en = false } = {}) {
  const [playing, toggle] = useState(false)
  const [ticks, set] = useState(36)
  useEffect(() => {
    if (!playing) return
    if (ticks >= 120) {
      toggle(false)
      return
    }
    const timer = setTimeout(() => set((t) => Math.min(120, t + 1)), 100)
    return () => clearTimeout(timer)
  }, [ticks, playing])
  return (
    <VoiceWave
      label={en ? 'Simulated position' : '模拟进度'}
      samples={samples}
      progress={ticks / 120}
      playing={playing}
      time={'0:' + String(Math.floor(ticks / 10)).padStart(2, '0')}
      toggleLabel={playing ? (en ? 'Pause' : '暂停') : en ? 'Simulate' : '模拟播放'}
      onSeek={(v) => set(Math.round(v * 120))}
      onToggle={() => {
        if (!playing && ticks >= 120) set(0)
        toggle(!playing)
      }}
    />
  )
}
