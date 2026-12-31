import { expect, test } from 'vitest'
import { beginSwipe, projectedTravel } from '@/components/fastui/swipe'
import { render, fireEvent, screen } from '@testing-library/react'
import { Example as Cards } from '../gallery/extensions/card-deck'
import { Example as Archive } from '../gallery/extensions/swipe-archive'
import { Example as Pages } from '../gallery/extensions/page-transition'

const pointer = (x: number, timeStamp: number, y = 20, pointerId = 1) => ({
  clientX: x,
  clientY: y,
  timeStamp,
  pointerId,
})

test('same short distance advances on a flick but not after holding still', () => {
  const quick = beginSwipe(pointer(80, 0))
  const slow = beginSwipe(pointer(80, 0))
  expect(projectedTravel(quick.sample(pointer(54, 34))!)).toBe(-54)
  expect(projectedTravel(slow.sample(pointer(54, 190))!)).toBe(-26)
  const held = beginSwipe(pointer(80, 0))
  held.sample(pointer(54, 40))
  expect(projectedTravel(held.sample(pointer(54, 260))!)).toBe(-26)
  expect(projectedTravel({ dx: -10, speed: -4 })).toBe(-10)
})
test('a late reversal cancels forward momentum and vertical intent stays locked', () => {
  const drag = beginSwipe(pointer(140, 0))
  expect(drag.sample(pointer(20, 10, 20, 2))).toBeUndefined()
  drag.sample(pointer(60, 106))
  const reverse = drag.sample(pointer(88, 136))!
  expect(projectedTravel(reverse)).toBe(-24)
  const scroll = beginSwipe(pointer(140, 0))
  expect(scroll.sample(pointer(120, 50, 53))).toBeUndefined()
  expect(scroll.sample(pointer(20, 100, 56))).toBeUndefined()
})
test('the card behind moves before release, cancelling preserves the selection', () => {
  const { container } = render(<Cards />)
  const pile = container.querySelector<HTMLElement>('.mx-pile')!
  pile.setPointerCapture = () => {}
  fireEvent.pointerDown(pile, { pointerId: 1, isPrimary: true, button: 0, clientX: 150, clientY: 45 })
  fireEvent.pointerMove(pile, { pointerId: 1, clientX: 106, clientY: 45 })
  const back = container.querySelector<HTMLElement>('[data-depth="1"]')!
  expect(back.style.transform).toContain('scale(0.97)')
  fireEvent.pointerCancel(pile, { pointerId: 1 })
  expect(back.style.transform).toBe('')
  expect(screen.getByRole('status').textContent).toBe('1 / 3')
})
test('a vertical scroll cannot flip the deck despite final horizontal travel', () => {
  const { container } = render(<Cards />)
  const pile = container.querySelector<HTMLElement>('.mx-pile')!
  pile.setPointerCapture = () => {}
  fireEvent.pointerDown(pile, { pointerId: 1, isPrimary: true, button: 0, clientX: 150, clientY: 45 })
  fireEvent.pointerMove(pile, { pointerId: 1, clientX: 140, clientY: 105 })
  fireEvent.pointerUp(pile, { pointerId: 1, clientX: 46, clientY: 120 })
  expect(screen.getByRole('status').textContent).toBe('1 / 3')
})
test('archive reveal does not relayout the face or commit when interrupted', () => {
  const { container } = render(<Archive />)
  const grip = container.querySelector<HTMLElement>('.fu-swipe-handle')!
  grip.setPointerCapture = () => {}
  fireEvent.pointerDown(grip, { pointerId: 5, button: 0, clientX: 200, clientY: 45 })
  fireEvent.pointerMove(grip, { pointerId: 5, clientX: 60, clientY: 45 })
  const face = grip.parentElement!
  expect(face.style.marginRight).toBe('')
  expect(parseFloat(face.style.getPropertyValue('--fu-reveal'))).toBeLessThanOrEqual(92)
  fireEvent.keyDown(grip, { key: 'Escape' })
  fireEvent.pointerUp(grip, { pointerId: 5, clientX: 60, clientY: 45 })
  expect(screen.getByLabelText('归档操作').getAttribute('aria-expanded')).toBe('false')
})
test('rapidly reversing pages leaves only one interactive panel', () => {
  const { container } = render(<Pages />)
  for (const name of ['平台', '设置完成', '工作区', '平台']) fireEvent.click(screen.getByRole('button', { name }))
  expect(container.querySelectorAll('[data-position="0"]:not([inert])')).toHaveLength(1)
  expect(screen.getByLabelText('选择平台').closest('[inert]')).toBeNull()
})
