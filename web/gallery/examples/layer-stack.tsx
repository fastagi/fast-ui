'use client'

import { useLayoutEffect, useRef } from 'react'
import { LayerStack } from '@/components/kit/layer-stack-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const frame = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    frame.current?.querySelector('[role="tablist"]')?.setAttribute('aria-label', en ? 'Layers' : '图层')
  }, [en])
  return (
    <div ref={frame} className="w-full max-w-[560px] overflow-clip">
      <style>{`
        .kit-layers .ui-lyr-menu { --ui-lyr-row: 40px; width: 48%; left: 51%; padding: 6px; border-radius: 12px }
        .kit-layers .ui-lyr-pill { top: 6px; left: 6px; right: 6px; border-radius: 8px }
        .kit-layers .ui-lyr-title { font-size: 13px }
        .kit-layers .ui-lyr-hint { font-size: 12px }
        @container (max-width: 425px) {
          .kit-layers .ui-lyr-menu { position: relative; transform: none; left: auto; top: auto; width: 100%; --ui-lyr-row: 40px }
          .kit-layers .ui-lyr-stack { position: relative; display: block; width: 246px; height: 164px; left: calc(50% - 69px) }
        }
      `}</style>
      <LayerStack className="kit-layers" interval={4200} items={[
        { title: en ? 'Events' : '事件触发', hint: 'Webhooks', icon: 'bolt' },
        { title: en ? 'Data' : '数据来源', hint: en ? 'Context' : '上下文', icon: 'database' },
        { title: en ? 'Integrations' : '应用集成', hint: 'APIs', icon: 'plug' },
        { title: en ? 'Models' : '模型选择', hint: en ? 'Routing' : '路由', icon: 'spark' },
        { title: en ? 'Tracing' : '运行追踪', hint: en ? 'Logs' : '日志', icon: 'pulse' },
      ]} />
    </div>
  )
}
