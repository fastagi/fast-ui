'use client'

import { useLayoutEffect, useRef } from 'react'
import { IntegrationBeam } from '@/components/kit/integration-beam-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const scene = root.current
    if (!scene) return
    // Watch only the live status and button state, never animation frames.
    const chip = scene.querySelector<HTMLElement>('.ui-ibm__chip-inner')
    const buttons = Array.from(scene.querySelectorAll('button[aria-pressed]'))
    const update = () => {
      const connected = buttons.filter((button) => button.getAttribute('aria-pressed') === 'true').length
      for (const button of buttons) {
        const name = button.getAttribute('aria-label')?.split(/[,，]/)[0]
        const active = button.getAttribute('aria-pressed') === 'true'
        const suffix = en ? (active ? ', connected' : ', paused') : (active ? '，已连接' : '，已暂停')
        if (name && button.getAttribute('aria-label') !== name + suffix) button.setAttribute('aria-label', name + suffix)
        const tip = button.querySelector('.ui-ibm__tip-state')
        if (tip) tip.textContent = en ? ' · Paused' : ' · 已暂停'
      }
      const label = chip?.querySelector('.ui-ibm__status')
      if (label) {
        const syncing = chip?.closest('[data-syncing]')
        const text = en
          ? syncing ? 'Syncing…' : connected ? connected + ' connected' : 'All paused'
          : syncing ? '同步中' : connected ? '已连接 ' + connected : '已全部暂停'
        if (label.textContent !== text) {
          label.textContent = text
          if (chip?.parentElement) chip.parentElement.style.width = chip.offsetWidth + 'px'
        }
      }
    }
    const live = scene.querySelector<HTMLElement>('.ui-ibm__sr')
    const announce = () => {
      if (!live || en) return
      const match = live.textContent?.match(/^(.+) (paused|connected)\. (\d+) of (\d+) connected\.$/)
      if (match && live.firstChild) live.firstChild.nodeValue = match[1] + (match[2] === 'paused' ? ' 已暂停' : ' 已连接') + '，已连接 ' + match[3] + ' / ' + match[4]
    }
    const observer = new MutationObserver(() => { update(); announce() })
    if (live) observer.observe(live, { childList: true, characterData: true, subtree: true })
    if (chip) observer.observe(chip, { childList: true })
    for (const button of buttons) observer.observe(button, { attributes: true, attributeFilter: ['aria-pressed'] })
    update()
    return () => observer.disconnect()
  }, [en])
  return (
    <div ref={root} className="w-full max-w-[520px]">
      <IntegrationBeam label={en ? 'Select an app to pause or resume its connection' : '选择应用可暂停或恢复连线'} center={{ name: 'FastUI', logo: <svg viewBox="0 0 32 32" width="60%" aria-hidden>
        <path d="M8 11a3 3 0 0 1 3-3h14l-2.5 4H12v3h8.5L18 19h-6v3l-4 3z" fill="currentColor" />
        <path d="M12 19h6l-6 3z" fill="#6BA8F9" />
      </svg> }} />
      <p className="mt-2 text-center text-sm text-[var(--fu-ink-2)]">{en ? 'Select an app to pause or resume its connection' : '选择应用可暂停或恢复连线'}</p>
    </div>
  )
}
