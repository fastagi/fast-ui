'use client'

import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/fastui/button'
import { CopyMark, copyText } from '@/components/fastui/motion'
import { cn } from '@/lib/utils'

interface ListBlock { type: 'list'; ordered: boolean; start: number; items: { text: string; children: ListBlock[] }[] }
type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; lang: string; text: string }
  | ListBlock

const FENCE = /^(\s*)(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/
const HEADING = /^ {0,3}(#{1,6})\s+(.*?)\s*#*$/
const ITEM = /^(\s*)(?:[-*+]|(\d{1,9})[.)])\s+(.*)$/
/** A marker that has arrived without its text. Hidden while streaming so symbols do not flash by. */
const BARE_MARKER = /(^|\n)[ \t]*(?:#{1,6}|[-*+]|\d{1,9}[.)]?|`{1,2}|~{1,2})[ \t]*$/

function parse(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')
  const blocks: Block[] = []
  let at = 0

  function list(indent: number): ListBlock {
    const first = ITEM.exec(lines[at])!
    const block: ListBlock = { type: 'list', ordered: first[2] !== undefined, start: Number(first[2] ?? 1), items: [] }
    while (at < lines.length) {
      const line = lines[at]
      if (!line.trim()) {
        const next = lines.slice(at).find((l) => l.trim())
        if (!next || !ITEM.test(next)) break
        at++
        continue
      }
      const item = ITEM.exec(line)
      if (item) {
        const depth = item[1].length
        if (depth < indent) break
        if (depth > indent + 1 && block.items.length) {
          block.items[block.items.length - 1].children.push(list(depth))
          continue
        }
        if ((item[2] !== undefined) !== block.ordered) break
        block.items.push({ text: item[3], children: [] })
      } else {
        if (FENCE.test(line) || HEADING.test(line)) break
        block.items[block.items.length - 1].text += `\n${line.trim()}`
      }
      at++
    }
    return block
  }

  while (at < lines.length) {
    const line = lines[at]
    const fence = FENCE.exec(line)
    const heading = HEADING.exec(line)
    const item = ITEM.exec(line)
    if (!line.trim()) at++
    else if (fence) {
      const [, pad, mark, lang] = fence
      const body: string[] = []
      for (at++; at < lines.length; at++) {
        const end = lines[at].trim()
        if (end.length >= mark.length && end === mark[0].repeat(end.length)) break
        body.push(lines[at].startsWith(pad) ? lines[at].slice(pad.length) : lines[at].trimStart())
      }
      at++
      blocks.push({ type: 'code', lang, text: body.join('\n') })
    } else if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] })
      at++
    } else if (item) blocks.push(list(item[1].length))
    else {
      const body = [line.trim()]
      for (at++; at < lines.length && lines[at].trim() && !FENCE.test(lines[at]) && !HEADING.test(lines[at]) && !ITEM.test(lines[at]); at++) body.push(lines[at].trim())
      blocks.push({ type: 'paragraph', text: body.join('\n') })
    }
  }
  return blocks
}

/** Closes or hides a half-written marker at the end of streaming text. */
function settle(source: string): string {
  const open = source.replace(/(`+)[^`]+\1|\*\*(?=\S)[\s\S]+?\*\*|\[[^\]\n]+\]\([^)\s]*\)/g, (done) => ' '.repeat(done.length))
  const code = /(`+)([^`]*)$/.exec(open)
  const bold = /\*\*(?=[^\s*])/.test(code ? open.slice(0, code.index) : open) ? '**' : ''
  if (code) return (code[2] ? source + code[1] : source.slice(0, code.index)) + bold
  const link = /\[([^\]\n]*)(?:\](?:\([^)\s]*)?)?$/.exec(open)
  if (link) return source.slice(0, link.index) + source.slice(link.index + 1, link.index + 1 + link[1].length) + bold
  return source.slice(0, /\*{0,2}$/.exec(open)!.index) + bold
}

/** Checks what the browser would really open, so tricks like a line break inside "javascript:" do not pass. */
function safeHref(href: string): string | undefined {
  try {
    return ['http:', 'https:', 'mailto:'].includes(new URL(href, 'https://relative.invalid').protocol) ? href : undefined
  } catch {
    return undefined
  }
}

const INLINE = /(`+)([^`]+)\1(?!`)|\*\*(?=\S)([\s\S]+?)\*\*|\[([^\]\n]+)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)|https?:\/\/[^\s<>()（）[\]，。；：！？、】》」"'`*]+/g

function Anchor({ href, children }: { href: string; children: ReactNode }) {
  const external = /^(https?:)?\/\//i.test(href)
  return (
    <a href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })} className="rounded-[var(--fu-r-tag)] underline decoration-[var(--fu-ink-3)] underline-offset-[3px] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fu-focus)]">
      {children}
    </a>
  )
}

function inline(text: string, linked = false): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const [whole, , code, bold, label, target] = match
    const key = match.index
    let node: ReactNode = whole
    let end = key + whole.length
    if (code !== undefined) node = <code key={key} className="rounded-[var(--fu-r-tag)] bg-[var(--fu-fill)] px-1 py-0.5 font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)]">{code.trim() || code}</code>
    else if (bold !== undefined) node = <strong key={key} className="font-medium">{inline(bold, linked)}</strong>
    else if (label !== undefined) {
      const href = safeHref(target)
      if (href !== undefined && !linked) node = <Anchor key={key} href={href}>{inline(label, true)}</Anchor>
    } else if (!linked) {
      const url = whole.replace(/[.,;:!?]+$/, '')
      end = key + url.length
      node = <Anchor key={key} href={url}>{url}</Anchor>
    }
    out.push(text.slice(last, key), node)
    last = end
  }
  out.push(text.slice(last))
  return out
}

function CodeBlock({ lang, text, caret }: { lang: string; text: string; caret: ReactNode }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 1600)
    return () => clearTimeout(timer)
  }, [result])
  const copy = async () => {
    try {
      await copyText(text)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }
  const message = result === 'copied' ? '已复制' : result === 'failed' ? '没复制成功，请手动选中' : ''
  return (
    <div className="flex items-start rounded-[var(--fu-r-control)] bg-[var(--fu-side)] shadow-[inset_0_0_0_var(--fu-stroke)_var(--fu-line)]">
      <pre tabIndex={0} aria-label={lang ? `${lang} 代码` : '代码'} className="m-0 min-w-0 flex-1 overflow-x-auto rounded-[var(--fu-r-control)] px-3 py-2.5 font-[family-name:var(--fu-mono)] text-[length:var(--fu-text-2)] leading-5 focus-visible:outline-2 focus-visible:outline-[var(--fu-focus)]"><code>{text}</code>{caret}</pre>
      {result === 'failed' && <span aria-hidden className="shrink-0 self-center px-1 text-[length:var(--fu-text)] text-[var(--fu-danger-fg)]">没复制成功</span>}
      <Button variant="ghost" size="icon" aria-label="复制代码" onClick={copy} className="m-0.5 hover:bg-[var(--fu-soft)]">
        <CopyMark done={result === 'copied'} />
      </Button>
      <span role="status" className="sr-only">{message}</span>
    </div>
  )
}

function List({ block, caret }: { block: ListBlock; caret: ReactNode }) {
  const Tag = block.ordered ? 'ol' : 'ul'
  return (
    <Tag start={block.ordered && block.start !== 1 ? block.start : undefined} className={cn('m-0 flex flex-col gap-1 pl-5 marker:text-[var(--fu-ink-3)]', block.ordered ? 'list-decimal' : 'list-disc')}>
      {block.items.map((item, i) => {
        const tail = i === block.items.length - 1 ? caret : null
        return (
          <li key={i}>
            <span className="whitespace-pre-line">{inline(item.text)}</span>
            {!item.children.length && tail}
            {item.children.map((child, j) => <div key={j} className="mt-1"><List block={child} caret={j === item.children.length - 1 ? tail : null} /></div>)}
          </li>
        )
      })}
    </Tag>
  )
}

export interface MarkdownBlockProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Headings, paragraphs, lists, inline code, code blocks, bold and links. Anything else, HTML included, shows as plain text. */
  text: string
  /** Text is still arriving: shows a caret and tidies half-written markers. */
  streaming?: boolean
}

export function MarkdownBlock({ text, streaming = false, className, ...props }: MarkdownBlockProps) {
  const blocks = useMemo(() => {
    const parsed = parse(streaming ? text.replace(BARE_MARKER, '$1') : text)
    if (!streaming) return parsed
    // Only the last piece of text can be half written.
    let last: { text: string } | undefined = undefined
    let block: Block | undefined = parsed[parsed.length - 1]
    while (block?.type === 'list') {
      const item: ListBlock['items'][number] = block.items[block.items.length - 1]
      last = item
      block = item.children[item.children.length - 1]
    }
    if (block && block.type !== 'code') last = block
    if (last) last.text = settle(last.text)
    return parsed
  }, [text, streaming])
  const caret = streaming ? <span aria-hidden data-caret className="fu-caret ml-0.5 inline-block h-4 w-2 bg-[var(--fu-ink)] align-[-3px]" /> : null

  return (
    <div className={cn('min-w-0 break-words text-[length:var(--fu-text)] leading-[22px] text-[var(--fu-ink)] [&>*+*]:mt-2.5 [&>[data-heading]+*]:mt-1', className)} {...props}>
      {blocks.map((block, i) => {
        const tail = i === blocks.length - 1 ? caret : null
        if (block.type === 'code') return <CodeBlock key={i} lang={block.lang} text={block.text} caret={tail} />
        if (block.type === 'list') return <List key={i} block={block} caret={tail} />
        if (block.type === 'paragraph') return <p key={i} className="m-0 whitespace-pre-line">{inline(block.text)}{tail}</p>
        // A message sits below the page's own headings, so levels start at h3.
        const Tag = `h${Math.min(6, block.level + 2)}` as 'h3'
        return <Tag key={i} data-heading className={cn('m-0 font-medium', block.level <= 2 && 'text-[length:var(--fu-text-title)]')}>{inline(block.text)}{tail}</Tag>
      })}
      {!blocks.length && caret && <p className="m-0">{caret}</p>}
    </div>
  )
}
