'use client'

import { useState } from 'react'

export interface NumberTickerProps {
  value: number
  locale?: string
  fractionDigits?: number
  className?: string
}

/** Format the accessible number once. Only changed places move, never punctuation. */
export function NumberTicker({ value, locale = 'zh-CN', fractionDigits = 0, className }: NumberTickerProps) {
  const digits = Math.max(0, Math.min(20, Math.trunc(fractionDigits) || 0))
  const text = new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
  const [last, setLast] = useState({ value, text, previous: text, at: 0, down: false })
  if (last.text !== text) {
    const at = performance.now()
    const rapid = last.at > 0 && at - last.at < 120
    setLast({ value, text, previous: rapid ? text : last.text, at, down: value < last.value })
  }
  const previous = Array.from(last.previous)
  const chars = Array.from(text)
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="fu-ticker" dir="ltr" data-down={last.down}>
        {chars.map((char, index) => {
          const place = chars.length - index
          const old = previous.at(-place)
          const moving = old && old !== char && /\p{Nd}/u.test(old) && /\p{Nd}/u.test(char)
          return <span key={place} className="fu-digit">
            {moving && <span key={'old' + char} className="fu-digit-out">{old}</span>}
            <span key={char} className={moving ? 'fu-digit-in' : undefined}>{char}</span>
          </span>
        })}
      </span>
    </span>
  )
}
