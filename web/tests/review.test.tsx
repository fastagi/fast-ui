import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'
import { CheckList, isCheckOpen, type CheckItem } from '@/components/fastui/check-list'
import { DefectNote } from '@/components/fastui/defect-note'
import { DiffView, parsePatch } from '@/components/fastui/diff-view'
import { EvidenceViewer } from '@/components/fastui/evidence-viewer'
import { PreviewCompare } from '@/components/fastui/preview-compare'

const ok: CheckItem = { id: 'a', title: '新增事项', status: 'passed', evidence: '端到端测试' }

describe('CheckList', () => {
  function Harness({ onMerge }: { onMerge: () => void }) {
    const [items, setItems] = useState<CheckItem[]>([ok, { id: 'b', title: '键盘', status: 'manual' }, { id: 'c', title: '窄屏', status: 'manual' }])
    const set = (id: string, patch: Partial<CheckItem>) => setItems((all) => all.map((i) => (i.id === id ? { ...i, ...patch } : i)))
    return <CheckList items={items} onMerge={onMerge} onPass={(id) => set(id, { status: 'passed', evidence: '你确认' })} onAcceptDefect={(id) => set(id, { status: 'accepted', note: '#14' })} />
  }

  test('merge opens only after a person settles every manual item, by keyboard', async () => {
    const user = userEvent.setup()
    const onMerge = vi.fn()
    render(<Harness onMerge={onMerge} />)
    const merge = screen.getByRole('button', { name: '合并' })
    expect(screen.getByRole('status').textContent).toBe('还差 2 条需要你确认')
    await user.click(merge)
    expect(onMerge).not.toHaveBeenCalled()

    screen.getAllByRole('button', { name: '通过' })[0].focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('status').textContent).toBe('还差 1 条需要你确认')
    // Focus continues at the next decision instead of falling back to the page.
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '通过' }))
    await user.click(screen.getByRole('button', { name: '带缺陷接受' }))
    expect(screen.getByText('带缺陷接受，#14')).toBeTruthy()
    expect(document.activeElement).toBe(merge)
    await user.keyboard('{Enter}')
    expect(onMerge).toHaveBeenCalledTimes(1)
  })

  test('a pass without evidence does not look or count as passed', async () => {
    const onMerge = vi.fn()
    render(<CheckList items={[{ ...ok, evidence: ' ' }]} onMerge={onMerge} />)
    expect(screen.queryByRole('img', { name: '通过' })).toBeNull()
    expect(screen.getByRole('img', { name: '缺证据' })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('1 条缺证据')
    await userEvent.click(screen.getByRole('button', { name: '合并' }))
    expect(onMerge).not.toHaveBeenCalled()
  })

  test('only settled statuses are closed, and an empty list cannot merge', () => {
    const open = (status: CheckItem['status']) => isCheckOpen({ ...ok, status })
    expect((['pending', 'passed', 'failed', 'manual', 'accepted', 'skipped'] as const).filter(open)).toEqual(['pending', 'failed', 'manual'])
    render(<CheckList items={[]} onMerge={() => {}} />)
    expect(screen.getByRole('button', { name: '合并' }).getAttribute('aria-disabled')).toBe('true')
  })
})

describe('parsePatch', () => {
  test('numbers lines across hunks and reads the missing trailing newline', () => {
    const [file] = parsePatch('--- a/x.ts\n+++ b/x.ts\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n\\ No newline at end of file\n@@ -10 +10,2 @@\n z\n+y\n')
    expect(file).toMatchObject({ path: 'x.ts', additions: 2, deletions: 1 })
    expect(file.lines.map((l) => [l.kind, l.oldLine, l.newLine])).toEqual([
      ['hunk', undefined, undefined], ['context', 1, 1], ['del', 2, undefined], ['add', undefined, 2], ['meta', undefined, undefined],
      ['hunk', undefined, undefined], ['context', 10, 10], ['add', undefined, 11],
    ])
  })

  test('content that looks like a header stays content', () => {
    const [file, ...rest] = parsePatch('--- a/q.sql\n+++ b/q.sql\n@@ -1,2 +1,2 @@\n--- old\n+++ new\n x\n-- \n2.40.0\n')
    expect(rest).toEqual([])
    expect(file.lines.slice(1).map((l) => [l.kind, l.text])).toEqual([['del', '-- old'], ['add', '++ new'], ['context', 'x']])
  })

  test('tells new, deleted, renamed and binary files apart', () => {
    const files = parsePatch([
      'diff --git a/n b/n', 'new file mode 100644', '--- /dev/null', '+++ b/n', '@@ -0,0 +1 @@', '+1',
      'diff --git a/d b/d', 'deleted file mode 100644', '--- a/d', '+++ /dev/null', '@@ -1 +0,0 @@', '-1',
      'diff --git a/r1 b/r2', 'rename from r1', 'rename to r2',
      'diff --git a/i.png b/i.png', 'Binary files a/i.png and b/i.png differ',
    ].join('\r\n'))
    expect(files.map((f) => [f.path, f.change, f.binary])).toEqual([['n', 'added', false], ['d', 'deleted', false], ['r2', 'renamed', false], ['i.png', 'modified', true]])
  })
})

describe('DiffView', () => {
  const patch = '--- a/x.ts\n+++ b/x.ts\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n'

  test('comments by keyboard, and a failed send keeps the text', async () => {
    const user = userEvent.setup()
    const onComment = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined)
    render(<DiffView patch={patch} onComment={onComment} />)
    await user.tab()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('第 2 行，删除，提意见')
    await user.keyboard('{ArrowDown}{Enter}')
    const input = screen.getByRole<HTMLInputElement>('textbox')
    expect(document.activeElement).toBe(input)
    await user.keyboard('改这里{Enter}')
    await screen.findByRole('alert')
    expect(input.value).toBe('改这里')
    await user.keyboard('{Enter}')
    expect(onComment).toHaveBeenLastCalledWith({ file: 'x.ts', side: 'new', line: 2, text: 'c' }, '改这里')
    await vi.waitFor(() => expect(screen.queryByRole('textbox')).toBeNull())
    expect(document.activeElement?.getAttribute('aria-label')).toBe('第 2 行，新增，提意见')
  })

  test('Enter while choosing a Chinese candidate does not send, Escape keeps the draft', async () => {
    const user = userEvent.setup()
    const onComment = vi.fn()
    render(<DiffView patch={patch} onComment={onComment} />)
    await user.click(screen.getByRole('button', { name: '第 2 行，新增，提意见' }))
    await user.type(screen.getByRole('textbox'), 'gai')
    // fireEvent returns false when the default action, submitting, was prevented.
    expect(fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', keyCode: 229 })).toBe(false)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox')).toBeNull()
    await user.keyboard('{Enter}')
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('gai')
    expect(onComment).not.toHaveBeenCalled()
  })

  test('folds long files, states empty and broken patches, keeps comments on vanished lines', async () => {
    const { rerender } = render(<DiffView patch={patch} maxLines={2} comments={[{ id: '1', file: 'x.ts', side: 'new', line: 99, author: '王磊', body: '旧意见' }]} />)
    expect(screen.getByText('旧意见')).toBeTruthy()
    expect(screen.queryByRole('cell', { name: 'c' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: '展开剩下的 2 行' }))
    expect(screen.getByRole('cell', { name: 'c' })).toBeTruthy()
    rerender(<DiffView patch="" />)
    expect(screen.getByText('没有改动')).toBeTruthy()
    rerender(<DiffView patch="hello" />)
    expect(screen.getByText(/读不出来/)).toBeTruthy()
  })
})

test('PreviewCompare moves by arrow keys and by dragging, within bounds', async () => {
  const user = userEvent.setup()
  render(<PreviewCompare before="旧" after="新" defaultPosition={95} />)
  const slider = screen.getByRole('slider')
  const now = () => slider.getAttribute('aria-valuenow')
  slider.focus()
  await user.keyboard('{ArrowLeft}')
  expect(now()).toBe('93')
  await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
  expect(now()).toBe('100')

  const frame = slider.parentElement!
  frame.getBoundingClientRect = () => ({ left: 100, width: 200 }) as DOMRect
  await user.pointer([{ keys: '[MouseLeft>]', target: frame, coords: { clientX: 150 } }, { coords: { clientX: 200 } }])
  expect(now()).toBe('50')
  await user.pointer([{ keys: '[/MouseLeft]' }, { target: frame, coords: { clientX: 290 } }])
  expect(now()).toBe('50')
})

test('EvidenceViewer opens each kind inline and says when a screenshot is gone', async () => {
  const user = userEvent.setup()
  render(
    <EvidenceViewer
      items={[
        { id: 't', kind: 'test', title: 'reload.spec.ts', status: 'failed', output: '1 failed' },
        { id: 's', kind: 'screenshot', title: '截图', src: '/x.png', alt: '刷新后' },
        { id: 'l', kind: 'log', title: '构建日志', text: Array.from({ length: 600 }, (_, i) => `line-${i}`).join('\n') },
      ]}
    />,
  )
  await user.click(screen.getByRole('button', { name: /reload/ }))
  expect(screen.getByText('1 failed')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: /截图/ }))
  expect(screen.queryByText('1 failed')).toBeNull()
  fireEvent.error(screen.getByRole('img', { name: '刷新后' }))
  expect(screen.getByRole('alert').textContent).toContain('截图打不开')
  await user.click(screen.getByRole('button', { name: /构建日志/ }))
  const log = () => screen.getByRole('region', { name: '构建日志 的内容' }).textContent!
  expect(log().startsWith('line-100\n')).toBe(true)
  await user.click(screen.getByRole('button', { name: '看全部' }))
  expect(log().startsWith('line-0\n')).toBe(true)
})

test('DefectNote asks for a destination until there is one', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  const { rerender } = render(<DefectNote title="会换行" onSave={onSave} />)
  expect(screen.getByText('还没写去处')).toBeTruthy()
  await user.type(screen.getByRole('textbox', { name: '这个缺陷去哪了' }), ' 问题 #14 {Enter}')
  expect(onSave).toHaveBeenCalledWith('问题 #14')
  rerender(<DefectNote title="会换行" destination="问题 #14" onSave={onSave} />)
  expect(screen.getByText('带缺陷接受')).toBeTruthy()
  expect(screen.queryByRole('textbox')).toBeNull()
})

test('keyboard submission of a defect lands on its recorded destination', async () => {
  const user = userEvent.setup()
  function Example() {
    const [destination, setDestination] = useState('')
    return <DefectNote title="模拟问题" destination={destination} onSave={setDestination} />
  }
  render(<Example />)
  await user.type(screen.getByRole('textbox'), 'UI-42{Enter}')
  expect(document.activeElement).toBe(await screen.findByText('UI-42'))
})
