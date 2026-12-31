import { useState } from 'react'
import { MotionIcon, motionIcons, type MotionIconName } from '@/components/fastui/motion-icons'

export function Example({ en = false } = {}) {
  const [active, set] = useState<{ name: MotionIconName; turn: number }>({ name: 'bell', turn: 0 })
  const labels = en
    ? ['Bell', 'Send', 'Heart', 'Scan', 'Sync', 'Sun', 'Wave', 'Download', 'Star', 'Check', 'Mail', 'More']
    : ['提醒', '发送', '喜欢', '扫描', '同步', '日照', '波形', '下载', '星标', '完成', '邮件', '更多']
  return (
    <div className="fu-mx mx-glyphs" role="group" aria-label={en ? 'Motion icons' : '动态图标'}>
      {motionIcons.map((name, i) => (
        <button
          type="button"
          key={name}
          title={labels[i]}
          aria-label={labels[i]}
          aria-pressed={name === active.name}
          onClick={() => set({ name, turn: active.turn + 1 })}
        >
          <MotionIcon
            name={name}
            key={active.name === name ? active.turn : 0}
            play={active.name === name && active.turn > 0}
          />
        </button>
      ))}
      <output>
        {labels[motionIcons.indexOf(active.name)]} · {active.name}
      </output>
    </div>
  )
}
