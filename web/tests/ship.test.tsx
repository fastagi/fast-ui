import { act, createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { ArtifactCard } from '../components/fastui/artifact-card'
import { MergeStatus } from '../components/fastui/merge-status'
import { PullRequestCard, type PullRequestStop, type PullRequestStopId } from '../components/fastui/pull-request-card'
import { ReleaseNote } from '../components/fastui/release-note'
import { VersionHistory } from '../components/fastui/version-history'

const done: Record<PullRequestStopId, PullRequestStop> = {
  requirement: { state: 'done', detail: '刷新后丢状态' },
  run: { state: 'done' },
  review: { state: 'done' },
  merge: { state: 'done' },
}

test('every pull request stop opens, by link or by callback', async () => {
  const open = vi.fn()
  const { rerender } = render(<PullRequestCard title="标题" status="merged" number={12} stops={done} onOpenStop={open} />)
  for (const stop of screen.getAllByRole('button')) await userEvent.click(stop)
  expect(open.mock.calls.map(([id]) => id)).toEqual(['requirement', 'run', 'review', 'merge'])

  rerender(<PullRequestCard title="标题" status="closed" number={12} stops={{ ...done, merge: { state: 'skipped', href: '#merge' } }} />)
  expect(screen.getByRole('link', { name: /合并.*不再进行/ }).getAttribute('href')).toBe('#merge')
  expect(screen.queryByRole('button')).toBeNull()
  expect(screen.getByText('已关闭')).toBeTruthy()
})

test('a stuck merge always says who has it', () => {
  const { rerender } = render(<MergeStatus status="conflict" resolver={{ name: '前端员工' }} />)
  const row = screen.getByRole('status')
  expect(row.textContent).toContain('前端员工在处理')
  rerender(<MergeStatus status="blocked" resolver={{ name: '王磊', kind: 'person' }} />)
  expect(row.textContent).toContain('等王磊处理')
  rerender(<MergeStatus status="blocked" />)
  expect(row.textContent).toContain('还没人处理')
  rerender(<MergeStatus status="merged" resolver={{ name: '前端员工' }} />)
  expect(row.textContent).toBe('已合并')
})

const versions = ['v5', 'v4', 'v3', 'v2', 'v1'].map((id) => ({ id, name: id, summary: `${id} 的变化` }))

test('rollback runs only after confirmation, and Escape backs out', async () => {
  const user = userEvent.setup()
  const onRollback = vi.fn()
  render(<VersionHistory versions={versions} currentId="v5" onRollback={onRollback} />)
  expect(screen.queryByRole('button', { name: '退回到 v5' })).toBeNull()

  const trigger = screen.getByRole('button', { name: '退回到 v4' })
  await user.click(trigger)
  expect(document.activeElement?.textContent).toBe('取消')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('group')).toBeNull()
  expect(document.activeElement).toBe(trigger)
  expect(onRollback).not.toHaveBeenCalled()

  await user.click(trigger)
  await user.click(screen.getByRole('button', { name: '确认退回' }))
  expect(onRollback.mock.calls).toEqual([['v4']])
  expect(screen.queryByRole('group')).toBeNull()
})

test('rollback progress blocks others, then reports done or offers retry', async () => {
  const onRollback = vi.fn()
  const view = (status: 'running' | 'done' | 'failed', currentId = 'v5') => <VersionHistory versions={versions} currentId={currentId} onRollback={onRollback} rollback={{ versionId: 'v4', status }} />
  const { rerender } = render(view('running'))
  expect(screen.getByRole('status').textContent).toBe('正在退回到 v4')
  for (const button of screen.getAllByRole<HTMLButtonElement>('button')) expect(button.disabled).toBe(true)

  rerender(view('failed'))
  await userEvent.click(screen.getByRole('button', { name: '重试' }))
  expect(onRollback).toHaveBeenCalledWith('v4')

  rerender(view('done', 'v4'))
  expect(screen.getByRole('status').textContent).toBe('已退回到 v4')
  expect(screen.getByText('当前版本').closest('li')?.textContent).toContain('v4')
})

test('folding never hides the live version', async () => {
  render(<VersionHistory versions={versions} currentId="v3" visible={1} />)
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  await userEvent.click(screen.getByRole('button', { name: '看更早的 2 个版本' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(5)
})

function Note({ onSave = async () => {}, onDirtyChange }: { onSave?: (items: string[]) => Promise<void>; onDirtyChange?: (dirty: boolean) => void }) {
  const [items, setItems] = useState(['旧内容'])
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  return <ReleaseNote version="v1" status={status} items={items} onDirtyChange={onDirtyChange} onSave={async (next) => { await onSave(next); setItems(next) }} onPublish={() => setStatus('published')} />
}
const leaveIsBlocked = () => {
  const event = createEvent('beforeunload', window, { cancelable: true })
  fireEvent(window, event)
  return event.defaultPrevented
}

test('release note saves cleaned lines and publishes', async () => {
  const user = userEvent.setup()
  render(<Note />)
  await user.click(screen.getByRole('button', { name: '修改' }))
  const editor = screen.getByRole('textbox')
  expect(document.activeElement).toBe(editor)
  expect(screen.queryByRole('button', { name: '发布' })).toBeNull()
  await user.clear(editor)
  expect(screen.getByRole<HTMLButtonElement>('button', { name: '保存' }).disabled).toBe(true)
  await user.type(editor, ' 第一条 {Enter}{Enter}第二条')
  await user.keyboard('{Control>}{Enter}{/Control}')
  expect((await screen.findAllByRole('listitem')).map((li) => li.textContent)).toEqual(['第一条', '第二条'])
  await user.click(screen.getByRole('button', { name: '发布' }))
  expect(screen.getByText('已发布')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})

test('unsaved edits survive cancel, tab close and a failed save', async () => {
  const user = userEvent.setup()
  const onDirtyChange = vi.fn()
  render(<Note onDirtyChange={onDirtyChange} onSave={() => Promise.reject(new Error('offline'))} />)
  await user.click(screen.getByRole('button', { name: '修改' }))
  expect(leaveIsBlocked()).toBe(false)
  const editor = screen.getByRole<HTMLTextAreaElement>('textbox')
  await user.type(editor, '，新内容')
  expect(leaveIsBlocked()).toBe(true)
  expect(onDirtyChange).toHaveBeenLastCalledWith(true)

  await user.keyboard('{Escape}')
  await user.click(screen.getByRole('button', { name: '继续修改' }))
  expect(editor.value).toBe('旧内容，新内容')
  await user.click(screen.getByRole('button', { name: '保存' }))
  expect((await screen.findByRole('alert')).textContent).toContain('没保存上')
  expect(editor.value).toBe('旧内容，新内容')

  await user.click(screen.getByRole('button', { name: '取消' }))
  await user.click(screen.getByRole('button', { name: '放弃修改' }))
  expect(screen.getByRole('listitem').textContent).toBe('旧内容')
  expect(leaveIsBlocked()).toBe(false)
  expect(onDirtyChange).toHaveBeenLastCalledWith(false)
})

test('a draft updated during editing warns instead of replacing the text', async () => {
  const view = (items: string[]) => <ReleaseNote version="v1" status="draft" items={items} onSave={() => {}} />
  const { rerender } = render(view(['旧内容']))
  await userEvent.click(screen.getByRole('button', { name: '修改' }))
  await userEvent.type(screen.getByRole('textbox'), '，我的')
  rerender(view(['员工的新草稿']))
  expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('旧内容，我的')
  expect(screen.getByText(/草稿被更新过/)).toBeTruthy()
})

test('artifacts open or download by kind, and only when ready', async () => {
  const retry = vi.fn()
  const { rerender } = render(<ArtifactCard kind="web" name="网页" href="/app" />)
  expect(screen.getByRole('link', { name: '打开 网页' }).getAttribute('target')).toBe('_blank')
  for (const kind of ['file', 'package'] as const) {
    rerender(<ArtifactCard kind={kind} name="报告" href="/report" fileName="a.pdf" />)
    expect(screen.getByRole('link', { name: '下载 报告' }).getAttribute('download')).toBe('a.pdf')
  }
  rerender(<ArtifactCard kind="file" name="报告" href="/report" status="preparing" progress={140} />)
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
  rerender(<ArtifactCard kind="file" name="报告" href="/report" status="failed" statusText="空间不够" onRetry={retry} />)
  expect(within(screen.getByRole('status')).getByText('空间不够')).toBeTruthy()
  await act(() => userEvent.click(screen.getByRole('button', { name: '重试 报告' })))
  expect(retry).toHaveBeenCalledOnce()
})

test('a failed save recovers a dropped keyboard focus and respects a move outside', async () => {
  const user = userEvent.setup()
  let reject!: () => void
  render(<><Note onSave={() => new Promise<void>((_, fail) => { reject = fail })} /><button>其他操作</button></>)
  await user.click(screen.getByText('修改'))
  await user.type(screen.getByRole('textbox'), '补充')
  const save = screen.getByRole('button', { name: '保存' })
  await user.click(save)
  save.blur()
  await act(async () => reject())
  expect(document.activeElement).toBe(save)
  await user.click(save)
  const outside = screen.getByText('其他操作')
  await user.click(outside)
  await act(async () => reject())
  expect(document.activeElement).toBe(outside)
})
