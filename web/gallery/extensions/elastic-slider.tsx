import { useState } from 'react'
import { ElasticSlider } from '@/components/fastui/motion-gestures'

export function Example({ en = false } = {}) {
  const [value, set] = useState(64)
  return <ElasticSlider label={en ? 'Intensity' : '效果强度'} value={value} onChange={set} />
}
