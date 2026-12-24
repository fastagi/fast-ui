'use client'

import { FileText, Plus } from 'lucide-react'
import { Fragment, useId, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { Button } from '@/components/fastui/button'
import { cn } from '@/lib/utils'

export type DiffLineKind = 'add' | 'del' | 'context' | 'hunk' | 'meta'

export interface DiffLine {
  kind: DiffLineKind
  text: string
  oldLine?: number
  newLine?: number
}

export interface DiffFile {
  path: string
  /** Set when the file was renamed. */
  oldPath?: string
  change: 'modified' | 'added' | 'deleted' | 'renamed'
  binary: boolean
  additions: number
  deletions: number
  lines: DiffLine[]
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/

function cleanPath(raw: string) {
  const path = raw.split('\t')[0].trim().replace(/^"(.*)"$/, '$1')
  return path === '/dev/null' ? '' : path.replace(/^[ab]\//, '')
}

/** Reads a unified patch, with or without git headers, for one or many files. */
export function parsePatch(patch: string): DiffFile[] {
  const rows = patch.split('\n').map((row) => row.replace(/\r$/, ''))
  if (rows.at(-1) === '') rows.pop()
  const files: DiffFile[] = []
  let file: DiffFile | undefined
  let oldLine = 0
  let newLine = 0
  // Lines the current hunk header still promises. They keep a deleted "-- x" from looking like a file header.
  let oldLeft = 0
  let newLeft = 0
  let inHunk = false

  const start = (path = ''): DiffFile => {
    const next: DiffFile = { path, change: 'modified', binary: false, additions: 0, deletions: 0, lines: [] }
    files.push(next)
    inHunk = false
    return next
  }

  rows.forEach((row, i) => {
    const promised = inHunk && (oldLeft > 0 || newLeft > 0)
    const header = !promised && row.startsWith('--- ') && rows[i + 1]?.startsWith('+++ ')

    if (row.startsWith('diff --git ')) {
      const paths = /^diff --git "?a\/(.+?)"? "?b\/(.+?)"?$/.exec(row)
      file = start(paths?.[2])
      return
    }
    if (header) {
      if (!file || file.lines.length) file = start()
      const path = cleanPath(row.slice(4))
      if (path) file.path ||= path
      else file.change = 'added'
      inHunk = false
      return
    }
    if (!inHunk && row.startsWith('+++ ')) {
      file ??= start()
      const path = cleanPath(row.slice(4))
      if (path) file.path = path
      else file.change = 'deleted'
      return
    }

    const hunk = HUNK.exec(row)
    if (hunk) {
      file ??= start()
      oldLine = Number(hunk[1])
      oldLeft = Number(hunk[2] ?? 1)
      newLine = Number(hunk[3])
      newLeft = Number(hunk[4] ?? 1)
      inHunk = true
      file.lines.push({ kind: 'hunk', text: row })
      return
    }

    // format-patch ends with a "-- " signature after the last hunk.
    if (inHunk && !promised && row === '-- ') {
      inHunk = false
      return
    }

    if (inHunk && file) {
      const sign = row[0]
      const text = row.slice(1)
      if (sign === '+') {
        file.lines.push({ kind: 'add', text, newLine: newLine++ })
        file.additions++
        newLeft--
      } else if (sign === '-') {
        file.lines.push({ kind: 'del', text, oldLine: oldLine++ })
        file.deletions++
        oldLeft--
      } else if (sign === ' ' || (row === '' && promised)) {
        // Some tools strip the trailing space of an empty context line.
        file.lines.push({ kind: 'context', text, oldLine: oldLine++, newLine: newLine++ })
        oldLeft--
        newLeft--
      } else if (sign === '\\') {
        file.lines.push({ kind: 'meta', text: '文件末尾没有换行' })
      }
      return
    }

    if (!file) return
    if (row.startsWith('new file mode')) file.change = 'added'
    else if (row.startsWith('deleted file mode')) file.change = 'deleted'
    else if (/^rename from /.test(row)) { file.change = 'renamed'; file.oldPath = row.slice(12) }
    else if (row.startsWith('rename to ')) file.path = row.slice(10)
    else if (row.startsWith('Binary files ') || row.startsWith('GIT binary patch')) file.binary = true
  })
  return files
}

/** A deleted line only exists on the old side. Added and unchanged lines use the new side. */
export interface DiffAnchor {
  file: string
  side: 'old' | 'new'
  line: number
  /** Content of the line, useful as context for the agent. */
  text: string
}

export interface DiffComment {
  id: string
  file: string
  side: 'old' | 'new'
  line: number
  author: string
  body: string
}

const changes = { added: '新文件', deleted: '已删除', renamed: '改名', modified: '' }
const signs = { add: '+', del: '−', context: ' ' }
const spoken = { add: '新增', del: '删除', context: '没改' }
const rowTone: Record<DiffLineKind, string> = {
  add: 'bg-[color-mix(in_srgb,var(--fu-success-bg)_70%,var(--fu-surface))]',
  del: 'bg-[color-mix(in_srgb,var(--fu-danger-bg)_70%,var(--fu-surface))]',
  context: 'bg-[var(--fu-surface)]',
  hunk: 'bg-[var(--fu-side)] text-[var(--fu-ink-2)]',
  meta: 'bg-[var(--fu-surface)] text-[var(--fu-ink-2)]',
}
/** A colored edge and sign, so the line itself can stay pale and readable. */
const rowEdge = { add: 'shadow-[inset_2px_0_0_var(--fu-success-dot)]', del: 'shadow-[inset_2px_0_0_var(--fu-danger-dot)]', context: '' }
const signTone = { add: 'text-[var(--fu-success-fg)]', del: 'text-[var(--fu-danger-fg)]', context: '' }

function anchorOf(file: DiffFile, line: DiffLine): DiffAnchor | undefined {
  const side = line.kind === 'del' ? 'old' : 'new'
  const number = side === 'old' ? line.oldLine : line.newLine
  return number === undefined ? undefined : { file: file.path, side, line: number, text: line.text }
}
const keyOf = (a: Pick<DiffAnchor, 'file' | 'side' | 'line'>) => `${a.side}:${a.line}:${a.file}`

function CommentForm({ label, submitLabel, value, onChange, onCancel, onSubmit }: {
  label: string
  submitLabel: string
  value: string
  onChange: (value: string) => void
  onCancel: () => void
  onSubmit: () => void | Promise<void>
}) {
  const id = useId()
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle')
  return (
    <form
      className="px-[var(--fu-pad)] py-3"
      onSubmit={async (event) => {
        event.preventDefault()
        if (!value.trim() || state === 'sending') return
        setState('sending')
        try {
          await onSubmit()
        } catch {
          setState('failed')
        }
      }}
    >
      <label htmlFor={id} className="text-[length:var(--fu-text)] leading-[18px] text-[var(--fu-ink-2)]">{label}</label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <input
          id={id}
          autoFocus
          autoComplete="off"
          value={value}
          aria-describedby={state === 'failed' ? `${id}-error` : undefined}
          onChange={(event) => { onChange(event.target.value); if (state === 'failed') setState('idle') }}
          onKeyDown={(event) => {
            // Enter that picks a Chinese candidate must not send.
            if (event.nativeEvent.isComposing || event.keyCode === 229) {
              if (event.key === 'Enter') event.preventDefault()
              return
            }
            if (event.key === 'Escape') { event.stopPropagation(); onCancel() }
          }}
          className="h-[calc(var(--fu-h)+4px)] min-w-0 flex-1 basis-40 rounded-[var(--fu-r-control)] [box-shadow:var(--fu-shadow)] bg-[var(--fu-surface)] px-[var(--fu-px)] text-[length:var(--fu-text)] text-[var(--fu-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)] pointer-coarse:h-11 pointer-coarse:text-base"
        />
        <Button type="submit" loading={state === 'sending'} disabled={!value.trim()}>{submitLabel}</Button>
        <Button variant="ghost" onClick={onCancel}>取消</Button>
      </div>
      {state === 'failed' && <p id={`${id}-error`} role="alert" className="m-0 mt-2 text-[length:var(--fu-text)] text-[var(--fu-danger-fg)]">没发出去，内容还在，可以再试一次</p>}
    </form>
  )
}

export interface DiffViewProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Unified patch text, as printed by git diff. */
  patch: string
  /** Name to show when the patch itself has no file header. */
  fileName?: string
  comments?: DiffComment[]
  /** Makes lines commentable. Return a promise to show progress; a rejection keeps the text. */
  onComment?: (anchor: DiffAnchor, body: string) => void | Promise<void>
  commentLabel?: string
  submitLabel?: string
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean
  /** Lines shown per file before the rest is folded. */
  maxLines?: number
}

export function DiffView({
  patch,
  fileName,
  comments = [],
  onComment,
  commentLabel = '让员工改这一行',
  submitLabel = '发给员工',
  wrap = false,
  maxLines = 400,
  className,
  ...props
}: DiffViewProps) {
  const root = useRef<HTMLDivElement>(null)
  const files = useMemo(() => {
    const parsed = parsePatch(patch)
    for (const file of parsed) file.path ||= fileName ?? '未命名文件'
    return parsed
  }, [patch, fileName])
  const [expanded, setExpanded] = useState<string[]>([])
  const [active, setActive] = useState<string>()
  const [editing, setEditing] = useState<string>()
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const shown = files.map((file) => (expanded.includes(file.path) ? file.lines : file.lines.slice(0, maxLines)))
  const anchors = files.flatMap((file, i) => shown[i].map((line) => ({ kind: line.kind, anchor: anchorOf(file, line) })))
  const keys = anchors.flatMap(({ anchor }) => (anchor ? [keyOf(anchor)] : []))
  const firstChange = anchors.find(({ kind }) => kind === 'add' || kind === 'del')?.anchor
  // One tab stop for the whole diff; arrow keys move between lines.
  const tabStop = active && keys.includes(active) ? active : firstChange ? keyOf(firstChange) : keys[0]

  const known = useMemo(
    () => new Set(files.flatMap((file) => file.lines.flatMap((line) => { const a = anchorOf(file, line); return a ? [keyOf(a)] : [] }))),
    [files],
  )
  const outdated = comments.filter((comment) => !known.has(keyOf(comment)))

  const focusLine = (key: string) =>
    Array.from(root.current?.querySelectorAll<HTMLElement>('[data-line]') ?? []).find((el) => el.dataset.line === key)?.focus()

  const move = (event: KeyboardEvent, key: string) => {
    const at = keys.indexOf(key)
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: keys.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    if (keys[to]) focusLine(keys[to])
  }

  const close = (key: string) => {
    setEditing((now) => (now === key ? undefined : now))
    focusLine(key)
  }

  if (!files.length) {
    return (
      <div className={cn('w-full rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] px-[var(--fu-pad)] py-6 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]', className)} {...props}>
        {patch.trim() ? '这份改动读不出来，格式不是 unified diff' : '没有改动'}
      </div>
    )
  }

  return (
    <div ref={root} className={cn('flex w-full min-w-0 flex-col gap-4 text-[var(--fu-ink)]', className)} {...props}>
      {files.map((file, fileIndex) => {
        const lines = shown[fileIndex]
        const hidden = file.lines.length - lines.length
        const digits = file.lines.reduce((most, line) => Math.max(most, String(Math.max(line.oldLine ?? 0, line.newLine ?? 0)).length), 3)
        const columns = { gridTemplateColumns: `${onComment ? '22px ' : ''}${digits + 1}ch ${digits + 1}ch 20px` }
        return (
          <section key={`${file.path}-${fileIndex}`} aria-label={file.path} className="min-w-0 overflow-hidden rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)]">
            <div className="flex items-center gap-2 px-[var(--fu-pad)] py-[var(--fu-row)] text-[length:var(--fu-text)]">
              <FileText aria-hidden className="size-4 shrink-0 text-[var(--fu-ink-2)]" />
              <span title={file.path} className="min-w-0 truncate font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5">{file.oldPath ? `${file.oldPath} → ${file.path}` : file.path}</span>
              {changes[file.change] && <span className="shrink-0 text-[var(--fu-ink-2)]">{changes[file.change]}</span>}
              <span className="ml-auto shrink-0 tabular-nums text-[var(--fu-ink-3)]">
                <span aria-hidden className="text-[length:var(--fu-text-2)]">{file.additions > 0 && <span className="text-[var(--fu-success-fg)]">+{file.additions}</span>} {file.deletions > 0 && <span className="text-[var(--fu-danger-fg)]">−{file.deletions}</span>}</span>
                <span className="sr-only">新增 {file.additions} 行，删除 {file.deletions} 行</span>
              </span>
            </div>

            {lines.length === 0 ? (
              <p className="m-0 border-t border-[var(--fu-line)] px-[var(--fu-pad)] py-4 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">{file.binary ? '二进制文件，没法逐行对比' : '内容没有变化'}</p>
            ) : (
              <div
                // A read-only diff has nothing focusable inside, so the scroller itself takes the keyboard.
                {...(!onComment && !wrap && { tabIndex: 0, role: 'region', 'aria-label': `${file.path} 的代码` })}
                className="overflow-x-auto border-t border-[var(--fu-line)] [container-type:inline-size] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)]"
              >
                <table className="w-full border-collapse text-left font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5">
                  <caption className="sr-only">{file.path} 的改动{onComment && '，用上下方向键换行，按回车提意见'}</caption>
                  <tbody>
                    {lines.map((line, i) => {
                      if (line.kind === 'hunk' || line.kind === 'meta')
                        return (
                          <tr key={i} className={rowTone[line.kind]}>
                            <td colSpan={2} className="whitespace-pre px-[var(--fu-pad)]">{line.text}</td>
                          </tr>
                        )
                      const anchor = anchorOf(file, line)!
                      const key = keyOf(anchor)
                      const kind = line.kind as 'add' | 'del' | 'context'
                      const notes = comments.filter((comment) => keyOf(comment) === key)
                      const gutter = (
                        <>
                          <span className="text-right text-[var(--fu-ink-3)]">{line.oldLine}</span>
                          <span className="text-right text-[var(--fu-ink-3)]">{line.newLine}</span>
                        </>
                      )
                      return (
                        <Fragment key={i}>
                          <tr className={cn('group', rowTone[kind])}>
                            <th scope="row" className={cn('sticky left-0 z-[1] select-none p-0 align-top font-normal', rowTone[kind], rowEdge[kind])}>
                              {onComment ? (
                                <button
                                  type="button"
                                  data-line={key}
                                  tabIndex={key === tabStop ? 0 : -1}
                                  aria-label={`第 ${anchor.line} 行，${spoken[kind]}，提意见`}
                                  aria-expanded={editing === key}
                                  onFocus={() => setActive(key)}
                                  onKeyDown={(event) => move(event, key)}
                                  onClick={() => setEditing(editing === key ? undefined : key)}
                                  style={columns}
                                  className="grid cursor-pointer pointer-coarse:min-h-9 pointer-coarse:items-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--fu-focus)]"
                                >
                                  <Plus aria-hidden className="ml-1.5 size-4 self-center rounded-[var(--fu-r-tag)] bg-[var(--fu-soft)] p-0.5 text-[var(--fu-on-soft)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100" />
                                  {gutter}
                                  <span className={cn('text-center', signTone[kind])}>{signs[kind]}</span>
                                </button>
                              ) : (
                                <span style={columns} className="grid">
                                  {gutter}
                                  <span className={cn('text-center', signTone[kind])}><span aria-hidden>{signs[kind]}</span><span className="sr-only">{spoken[kind]}</span></span>
                                </span>
                              )}
                            </th>
                            <td className={cn('w-full pr-4', wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre')}>{line.text || ' '}</td>
                          </tr>
                          {(notes.length > 0 || editing === key) && (
                            <tr>
                              <td colSpan={2} className="bg-[var(--fu-side)] p-0 font-[family-name:var(--fu-sans)]">
                                {/* Stays in view while the code scrolls sideways. */}
                                <div className="fu-in sticky left-0 w-[100cqw] p-2"><div className="divide-y divide-[var(--fu-line)] rounded-[var(--fu-r-control)] bg-[var(--fu-surface)] [box-shadow:var(--fu-shadow)]">
                                  {notes.map((note) => <Note key={note.id} note={note} />)}
                                  {onComment && editing === key && (
                                    <CommentForm
                                      label={commentLabel}
                                      submitLabel={submitLabel}
                                      value={drafts[key] ?? ''}
                                      onChange={(value) => setDrafts((all) => ({ ...all, [key]: value }))}
                                      onCancel={() => close(key)}
                                      onSubmit={async () => {
                                        await onComment(anchor, (drafts[key] ?? '').trim())
                                        setDrafts(({ [key]: _, ...rest }) => rest)
                                        close(key)
                                      }}
                                    />
                                  )}
                                </div></div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {hidden > 0 && (
              <div className="border-t border-[var(--fu-line)] p-2 text-center">
                <Button variant="ghost" onClick={() => setExpanded((all) => [...all, file.path])}>展开剩下的 {hidden} 行</Button>
              </div>
            )}
          </section>
        )
      })}
      {outdated.length > 0 && (
        <section aria-label="对应的行已经变了" className="rounded-[var(--fu-r-card)] [box-shadow:var(--fu-shadow-card)] bg-[var(--fu-surface)] py-2">
          <p className="m-0 px-[var(--fu-pad)] py-1 text-[length:var(--fu-text)] text-[var(--fu-ink-2)]">这些意见对应的行已经不在这份改动里</p>
          {outdated.map((note) => <Note key={note.id} note={note} where={`${note.file}:${note.line}`} />)}
        </section>
      )}
    </div>
  )
}

function Note({ note, where }: { note: DiffComment; where?: string }) {
  return (
    <div className="px-3 py-2 text-[length:var(--fu-text)] leading-5">
      <span className="font-medium">{note.author}</span>
      {where && <span className="ml-2 break-all font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">{where}</span>}
      <p className="m-0 whitespace-pre-wrap break-words text-[var(--fu-ink-2)]">{note.body}</p>
    </div>
  )
}
