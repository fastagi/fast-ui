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
