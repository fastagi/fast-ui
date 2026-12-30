import { MotionClip, scaleKeyframes } from '@/components/fastui/visuals'

export function Example({ en = false } = {}) {
  const pulse = scaleKeyframes(
    {
      a: 1,
      k: [
        { t: 0, s: [100, 100] },
        { t: 6, s: [135, 135] },
        { t: 15, s: [100, 100] },
      ],
    },
    30,
  )
  return (
    <div className="fu-flow">
      <MotionClip {...pulse} label={en ? 'Pulse' : '脉冲'}>
        ◉
      </MotionClip>
      <MotionClip
        label={en ? 'Play' : '播放'}
        frames={[{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(12deg)' }, { transform: 'scale(1)' }]}
      >
        ✦
      </MotionClip>
    </div>
  )
}
