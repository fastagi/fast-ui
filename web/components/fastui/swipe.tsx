import type { PointerEvent } from 'react'

type Sample = Pick<PointerEvent, 'pointerId' | 'clientX' | 'clientY' | 'timeStamp'>

/** Gesture distances are CSS pixels. Velocity uses only a short, recent sample window. */
export function beginSwipe(e: Sample) {
  const { clientX: x, clientY: y, pointerId: id, timeStamp } = e
  let axis: 'x' | 'y' | undefined
  const samples = [{ x, timeStamp }]
  function sample(event: Sample) {
    if (event.pointerId !== id) return
    const dx = event.clientX - x,
      dy = event.clientY - y
    if (!axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 6) axis = Math.abs(dx) > Math.abs(dy) * 1.12 ? 'x' : 'y'
    if (axis !== 'x') return
    const t = event.timeStamp
    while (samples.length && t - samples[0].timeStamp > 85) samples.shift()
    const first = samples[0]
    const elapsed = first ? t - first.timeStamp : 0
    const speed = elapsed >= 10 ? (event.clientX - first.x) / elapsed : 0
    if (!samples.length || t > samples[samples.length - 1].timeStamp) samples.push({ x: event.clientX, timeStamp: t })
    return { dx, speed }
  }
  return { id, sample }
}

/** Predict at most 28px. A tap or a late reversal cannot fling the next item. */
export function projectedTravel({ dx, speed }: { dx: number; speed: number }) {
  if (Math.abs(dx) < 18) return dx
  return dx + Math.max(-28, Math.min(28, speed * 44))
}
