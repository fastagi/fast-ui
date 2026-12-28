import { publicPath } from '../mount'
import { Link } from '../router'
import { ArrowDownToLine, Check, Layers } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { useSmoothHeight } from '@/components/fastui/motion'
import { CounterDemo } from '../docs/number-ticker'
import { useEnglish, translate } from '../locale'
import { setLook, useLook } from '../look'
import { materials, resolveLook } from '../theme-design'

const actions = [
  ['等待授权', '本次只读取选中的项目。', 'Permission needed', 'Read access to the selected project only.'],
  ['正在检查', '检查所选组件的键盘焦点、空状态和小屏布局，保留页面中的输入内容。', 'Checking the preview', 'Review keyboard focus, empty states and compact layouts while preserving input.'],
  ['检查完成', '结果已保存到本地。', 'Review complete', 'Results saved locally.'],
]

function ChangeDemo() {
  const en = useEnglish()
  const [index, setIndex] = useState(0)
  const ref = useSmoothHeight<HTMLDivElement>(index)
  const item = actions[index]
  return <div className="w-full max-w-[310px] rounded-[var(--fu-r-card)] bg-[var(--fu-surface)] p-4 [box-shadow:var(--fu-shadow-card)]">
    <div ref={ref} role="status" aria-atomic="true">
      <div key={index} className="fu-in">
        <p className="text-sm font-medium">{item[en ? 2 : 0]}</p>
        <p className="mt-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{item[en ? 3 : 1]}</p>
      </div>
    </div>
    <div className="mt-4 flex items-center justify-between">
      <span className="text-xs tabular-nums text-[var(--fu-ink-3)]">{index + 1} / 3</span>
      <Button size="sm" variant="secondary" onClick={() => setIndex((index + 1) % actions.length)}>
        {en ? 'Switch state' : '切换状态'}
      </Button>
    </div>
  </div>
}

export function Identity() {
  const en = useEnglish()
  const look = useLook()
  const title = 'mb-2 scroll-mt-20 text-[17px] font-medium'
  const note = 'mb-4 text-[13px] leading-5 text-[var(--fu-ink-2)]'
  return <>
    <section className="mt-10" aria-labelledby="brand">
      <h2 className={title} id="brand">{en ? 'Brand' : '品牌标识'}</h2>
      <p className={note}>{en ? 'Use the blue mark for FastUI. Use monochrome for print or single-color contexts. Keep a quarter of the mark clear on each side.' : '蓝色标志用于 FastUI 品牌入口。印刷和单色场景用黑白版，四周至少留出标志宽度的四分之一。'}</p>
      <div className="identity-grid">
        {['#ffffff', '#f4f4f4', '#292929'].map((bg, i) => {
          const src = publicPath(['/fastui.svg', '/fastui-mono.svg', '/fastui-reverse.svg'][i])
          return <div key={bg} className="flex flex-col" style={{ background: bg, color: i === 2 ? '#ffffff' : '#212121' }}>
            <div className="flex min-h-32 items-center justify-center gap-2 text-[24px] font-semibold tracking-tight">
              <img src={src} width={34} height={34} alt="" />FastUI
            </div>
            <a href={src} download className="flex items-center justify-between px-4 py-3 text-xs hover:underline">
              {(en ? ['Blue', 'Monochrome', 'Reverse'] : ['品牌蓝', '单色', '反白'])[i]} · SVG <ArrowDownToLine size={14} />
            </a>
          </div>
        })}
      </div>
    </section>
    <section className="mt-10" aria-labelledby="materials">
      <h2 className={title} id="materials">{en ? 'Surface materials' : '表面材质'}</h2>
      <p className={note}>{en ? 'Apply a finish to the header and popovers. Text-heavy surfaces stay opaque.' : '点击应用到顶栏和浮层。正文保持实底，系统要求降低透明度时自动回退。'}</p>
      <div className="identity-grid">
        {materials.map((name, i) => {
          const { vars } = resolveLook({ ...look, material: i })
          return <button type="button" className="material-sample" key={name} onClick={() => setLook({ material: i })} aria-pressed={i === look.material}>
            <span className="flex items-center gap-2 rounded-[var(--fu-r-panel)] p-4 text-sm font-medium [box-shadow:var(--fu-shadow-pop)]"
              style={{ backgroundColor: vars['layer-bg'], backdropFilter: vars['layer-filter'] }}>
              <Layers size={16} />{en ? translate(name) : name}
              {i === look.material && <Check size={16} className="ml-auto text-[var(--fu-focus)]" />}
            </span>
          </button>
        })}
      </div>
      <Link href="/glass" className="mt-4 inline-block text-[13px] text-[var(--fu-on-soft)] underline underline-offset-4">{en ? 'Browse Liquid Glass components' : '查看独立的液态玻璃组件'}</Link>
    </section>
    <section className="mt-10" aria-labelledby="motion-examples">
      <h2 className={title} id="motion-examples">{en ? 'Motion in context' : '动效试验台'}</h2>
      <p className={note}>{en ? 'Change the amount or switch states. Stable digits stay still and the container follows the message height.' : '用加减键观察变化的数位，切换状态看容器如何跟随内容高度。快速连按时直接显示结果。'}</p>
      <div className="identity-grid motion-samples"><div><CounterDemo /></div><div><ChangeDemo /></div></div>
    </section>
  </>
}
