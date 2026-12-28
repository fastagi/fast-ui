import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { NumberTicker } from '@/components/fastui/number-ticker'

test('keeps stable digits and separators still while exposing a single formatted number', () => {
  const { container, rerender } = render(<NumberTicker value={1290} fractionDigits={2} locale="de-DE" />)
  const first = container.querySelector('.fu-digit')
  expect(container.querySelector('.fu-digit-in')).toBeNull()
  rerender(<NumberTicker value={1280} fractionDigits={2} locale="de-DE" />)
  expect(container.querySelector('.sr-only')?.textContent).toBe('1.280,00')
  expect(container.querySelector('.fu-digit')).toBe(first)
  expect(container.querySelectorAll('.fu-digit-in')).toHaveLength(1)
  expect(container.querySelector('.fu-digit-out')?.textContent).toBe('9')
  expect(container.querySelector('.fu-ticker')?.getAttribute('data-down')).toBe('true')
  rerender(<NumberTicker value={9999} />)
  expect(container.querySelector('.sr-only')?.textContent).toBe('9,999')
})
