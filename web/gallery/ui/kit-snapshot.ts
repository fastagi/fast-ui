/** Resolve one-shot entrances in the detached export. Do not fast-forward the live demo. */
export function settleKitSnapshot(root: Element) {
  const example = root.querySelector<HTMLElement>('[data-snapshot-example][data-kit]')
  if (!example) return
  const style = (selector: string, rules: Partial<CSSStyleDeclaration>) => {
    for (const node of example.querySelectorAll<HTMLElement | SVGElement>(selector)) {
      Object.assign(node.style, { animation: 'none', transition: 'none', ...rules })
    }
  }
  switch (example.dataset.kit) {
    case 'number-ticker': {
      const ticker = example.querySelector('.ui-nt')
      const target = ticker?.querySelector('.ui-nt__sr')?.textContent
      if (ticker && target) ticker.textContent = target
      break
    }
    case 'agent-team': {
      const text = example.querySelector('.ui-atm-typed')
      const prompt = example.querySelector<HTMLElement>('[data-team-prompt]')?.dataset.teamPrompt
      if (text && prompt) text.textContent = prompt
      style('.ui-atm-lines,.ui-atm-text', { opacity: '1' })
      style('.ui-atm-reveal', { strokeDashoffset: '0' })
      style('.ui-atm-node,.ui-atm-role,.ui-atm-dot', { opacity: '1', transform: 'none' })
      break
    }
    case 'logo-cluster':
      style('.ui-lc-mid,.ui-lc-bubble', { opacity: '1', scale: '1' })
      break
    case 'ghosted-chat':
      style('.ui-gc-status,.ui-gc-bubbles > *', { filter: 'none', opacity: '1', transform: 'none' })
      break
    case 'text-reveal':
      style('.ui-trv__p', { opacity: '1', filter: 'none', transform: 'none' })
      break
    case 'grid-background':
      style('.ui-gb-reveal', { maskImage: 'none' })
      break
    case 'skeleton':
      style('.ui-sklc-loading', { opacity: '1' })
      break
  }
}
