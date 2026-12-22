import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { InboxPage } from '@/components/blocks/inbox-page'
import { TasksPage, type PendingDecision } from '@/components/blocks/tasks-page'

const decision = (id: string, title: string): PendingDecision => ({
  id, title, agent: '前端员工', task: '示例',
  actions: [{ id: 'yes', label: `同意${id}`, outcome: 'approved' }, { id: 'no', label: `拒绝${id}`, outcome: 'rejected' }],
})
const three = [decision('A', '甲？'), decision('B', '乙？'), decision('C', '丙？')]

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

test('a settled lead decision does not cut off an undo running in the list', async () => {
  const onDecide = vi.fn()
  const view = render(<TasksPage decisions={three} tasks={[]} onDecide={onDecide} />)
  fireEvent.click(screen.getByRole('button', { name: /同意B/ }))
  view.rerender(<TasksPage decisions={three.slice(1)} tasks={[]} onDecide={onDecide} />)
  expect(onDecide).not.toHaveBeenCalled()
  await act(() => vi.advanceTimersByTimeAsync(7000))
  expect(onDecide).toHaveBeenCalledTimes(1)
  expect(onDecide.mock.calls[0][0].id).toBe('B')
})

test('opening another decision keeps the undo window of the first', async () => {
  const onDecide = vi.fn()
  render(<InboxPage decisions={three} onDecide={onDecide} />)
  fireEvent.click(screen.getByRole('button', { name: /同意A/ }))
  fireEvent.click(within(screen.getByRole('list', { name: '等你决定的事' })).getByRole('button', { name: /乙/ }))
  expect(onDecide).not.toHaveBeenCalled()
  await act(() => vi.advanceTimersByTimeAsync(7000))
  expect(onDecide).toHaveBeenCalledTimes(1)
  expect(onDecide.mock.calls[0][0].id).toBe('A')
})

test('a loading or failed page never claims that nothing is waiting', () => {
  const view = render(<InboxPage decisions={[]} loading onDecide={() => {}} />)
  expect(screen.queryByText('都处理完了')).toBeNull()
  view.rerender(<InboxPage decisions={[]} error="服务器没有回应" onDecide={() => {}} />)
  expect(screen.queryByText('都处理完了')).toBeNull()
  expect(screen.getByText('服务器没有回应')).toBeTruthy()
})
