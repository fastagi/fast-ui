import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { InboxLayout } from '@/components/blocks/inbox-layout'

const rows = [{ id: 'a', title: 'First' }, { id: 'b', title: 'Second' }]
const ui = (list = rows) => <InboxLayout label="Inbox" rows={list} renderDetail={(row) => <input aria-label={`Note ${row.id}`} />} />

test('a draft survives opening another row and other rows leaving', () => {
  const { rerender } = render(ui())
  fireEvent.click(screen.getByRole('button', { name: 'Second' }))
  fireEvent.change(screen.getByLabelText('Note b'), { target: { value: 'draft' } })
  fireEvent.click(screen.getByRole('button', { name: 'First' }))
  expect(screen.queryByRole('textbox', { name: 'Note b' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Second' }))
  rerender(ui(rows.slice(1)))
  screen.getByRole('textbox', { name: 'Note b' })
  expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Note b' }).value).toBe('draft')
})

test('opens the next row when the open one leaves', () => {
  const { rerender } = render(ui())
  fireEvent.click(screen.getByRole('button', { name: 'First' }))
  rerender(ui(rows.slice(1)))
  screen.getByRole('textbox', { name: 'Note b' })
})

test('returning to the list focuses the actual opener, then removal focuses the next visible row', () => {
  const { rerender } = render(ui())
  const second = screen.getByRole('button', { name: 'Second' })
  fireEvent.click(second)
  fireEvent.click(screen.getByRole('button', { name: '返回列表' }))
  expect(document.activeElement).toBe(second)
  fireEvent.click(second)
  screen.getByLabelText('Note b').focus()
  rerender(ui(rows.slice(0, 1)))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'First' }))
})

test('background completion does not steal focus from another detail', () => {
  const { rerender } = render(ui())
  fireEvent.click(screen.getByRole('button', { name: 'Second' }))
  const editor = screen.getByLabelText('Note b')
  editor.focus()
  rerender(ui(rows.slice(1)))
  expect(document.activeElement).toBe(editor)
})
