import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Plus, Download, ShieldCheck, Ellipsis, Trash2 } from 'lucide-react'
import { Button } from '@/components/fastui/button'
import { buttons, buttonStates } from '../spec'
import { jsxText } from '../doc'
import { Snapshot } from './snapshot'
import { CopyButton } from './copy'
import './button-sheet.css'

const glyphs = [Plus, ShieldCheck, Download, Ellipsis, Trash2]
const imports = ['Plus', 'ShieldCheck', 'Download', 'Ellipsis', 'Trash2']
const enNames = ['Primary', 'Soft', 'Secondary', 'Ghost', 'Danger']
const enLabels = ['Create', 'Allow', 'Export', 'More', 'Delete']
const zhLabels = ['新建', '允许', '导出', '更多', '删除']
const states = ['Default', 'Hover', 'Pressed', 'Focus', 'Loading', 'Disabled']
type Row = (typeof buttons)[number]
type Section = 'variants' | 'states' | 'sizes' | 'meaning'
const meaning = [
  ['success', '通过', 'Approve'],
  ['warning', '暂停', 'Pause'],
  ['danger', '删除', 'Delete'],
] as const
const weights = ['primary', 'soft', 'secondary', 'ghost'] as const

export function buttonSheetCode(en: boolean, section?: Section, custom?: string) {
  if (section === 'meaning') {
    const rows = meaning.map(([tone, zh, english]) =>
      weights
        .map(
          (variant) =>
            '        <Button tone="' + tone + '" variant="' + variant + '">' + (en ? english : zh) + '</Button>',
        )
        .join('\n'),
    )
    return (
      "import { Button } from '@/components/fastui/button'\n\nexport function Example() {\n  return (\n    <div className='grid gap-4'>\n" +
      rows.map((row) => '      <div className="flex flex-wrap gap-2">\n' + row + '\n      </div>').join('\n') +
      '\n    </div>\n  )\n}'
    )
  }
  const label = (index: number) => (index === 0 && custom !== undefined ? custom : (en ? enLabels : zhLabels)[index])
  const iconImports =
    section === 'states'
      ? ''
      : 'import { ' +
        (section === 'sizes' ? imports.join(', ') : 'Plus, Ellipsis, Download') +
        " } from 'lucide-react'\n"
  const rows = buttons.map(({ variant }, index) => {
    const attrs = ' variant="' + variant + '"'
    const name = jsxText(label(index))
    const icon = ' icon={<' + imports[index] + ' size={16} aria-hidden />}'
    const sample = (extra = '') => '<Button' + attrs + extra + '>' + name + '</Button>'
    if (section === 'states')
      return buttonStates
        .map(([key]) =>
          sample(
            key === 'disabled' || key === 'loading'
              ? ' ' + key
              : key === 'rest'
                ? ''
                : ' data-fu-preview="' + key + '"',
          ),
        )
        .join('\n        ')
    if (section === 'sizes')
      return [
        sample(' size="sm"'),
        sample(),
        sample(icon),
        '<Button' + attrs + ' size="icon" aria-label={' + JSON.stringify(label(index)) + '}' + icon + ' />',
      ].join('\n        ')
    return sample()
  })
  if (section === 'variants') {
    const sizeRow = [
      '<Button variant="secondary" size="sm" icon={<Plus aria-hidden size={16} />}> ' +
        (en ? 'Add item' : '添加项目') +
        '</Button>',
      '<Button icon={<Download aria-hidden size={16} />}> ' + (en ? 'Download report' : '下载报告') + '</Button>',
      '<Button variant="ghost" size="icon" aria-label="' + label(3) + '" icon={<Ellipsis aria-hidden size={16} />} />',
    ]
    const feedbackRow = [
      '<Button variant="secondary" loading>' + label(2) + '</Button>',
      '<Button disabled>' + jsxText(label(0)) + '</Button>',
      '<Button variant="soft" aria-pressed="true">' + (en ? 'Selected' : '已选中') + '</Button>',
    ]
    const first = rows.splice(0)
    rows.push(first.join('\n        '), sizeRow.join('\n        '), feedbackRow.join('\n        '))
  }
  return (
    iconImports +
    'import { Button } from \'@/components/fastui/button\'\n\nexport function Example() {\n  return (\n    <div className="grid gap-4">\n      ' +
    rows
      .map((row) => '<div className="flex flex-wrap items-center gap-3">\n        ' + row + '\n      </div>')
      .join('\n      ') +
    '\n    </div>\n  )\n}'
  )
}

function Try({
  row,
  index,
  en,
  icon = false,
  only = false,
  small = false,
  custom,
  glyph,
}: {
  custom?: string
  glyph?: typeof Plus
  row: Row
  index: number
  en: boolean
  icon?: boolean
  only?: boolean
  small?: boolean
}) {
  const [phase, set] = useState(0)
  useEffect(() => {
    if (!phase) return
    const id = setTimeout(() => set(phase === 1 ? 2 : 0), phase === 1 ? 650 : 1100)
    return () => clearTimeout(id)
  }, [phase])
  const Glyph = phase === 2 ? Check : (glyph ?? glyphs[index])
  const label = custom ?? (en ? enLabels : zhLabels)[index]
  return (
    <Button
      variant={row.variant}
      size={only ? 'icon' : small ? 'sm' : 'md'}
      aria-label={only ? label : undefined}
      title={only ? label : undefined}
      icon={(icon || only) && <Glyph aria-hidden size={16} />}
      loading={phase === 1}
      onClick={() => set(1)}
    >
      {only ? null : phase === 2 && !icon ? (
        <>
          <span className="invisible">{label}</span>
          <Check className="absolute left-1/2 -translate-x-1/2" size={16} aria-label={en ? 'Done' : '完成'} />
        </>
      ) : (
        label
      )}
    </Button>
  )
}

function SheetGroup({ kind, en, title, children }: { kind: Section; en: boolean; title: string; children: ReactNode }) {
  const target = useRef<HTMLDivElement>(null)
  return (
    <section className="bs-section" aria-label={title}>
      <div className="bs-caption">
        <h2>{title}</h2>
        <div data-snapshot-omit="">
          <CopyButton
            size="sm"
            variant="ghost"
            label={en ? 'Copy code' : '复制代码'}
            text={() => buttonSheetCode(en, kind)}
          />
          <Snapshot name={'Button-' + kind} title={title} target={target} />
        </div>
      </div>
      <div ref={target}>{children}</div>
    </section>
  )
}

export function ButtonSheet({ en }: { en: boolean }) {
  const [chosen, toggle] = useState(true)
  return (
    <div className="bs-sheet">
      <SheetGroup kind="variants" en={en} title={en ? 'Button styles' : '按钮样式'}>
        <div className="bs-looks">
          <div>
            <small>{en ? 'Styles' : '操作层级'}</small>
            <div>
              {buttons.map((row, j) => (
                <Try key={row.variant} row={row} index={j} en={en} />
              ))}
            </div>
          </div>
          <div>
            <small>{en ? 'Icons & sizes' : '图标与尺寸'}</small>
            <div>
              <Try row={buttons[2]} index={2} en={en} small icon glyph={Plus} custom={en ? 'Add item' : '添加项目'} />
              <Try
                row={buttons[0]}
                index={0}
                en={en}
                icon
                glyph={Download}
                custom={en ? 'Download report' : '下载报告'}
              />
              <Try row={buttons[3]} index={3} en={en} only />
            </div>
          </div>
          <div>
            <small>{en ? 'Feedback' : '状态反馈'}</small>
            <div>
              <Button variant="secondary" loading>
                {en ? 'Export' : '导出'}
              </Button>
              <Button disabled>{en ? 'Create' : '新建'}</Button>
              <Button variant="soft" aria-pressed={chosen} onClick={() => toggle(!chosen)}>
                {chosen ? (en ? 'Selected' : '已选中') : en ? 'Select' : '选择'}
              </Button>
            </div>
          </div>
        </div>
      </SheetGroup>
      <SheetGroup kind="sizes" en={en} title={en ? 'Sizes and icons' : '尺寸和图标'}>
        <div className="bs-matrix bs-sizes">
          <div className="bs-line bs-legend">
            <span />
            {(en ? ['Small', 'Standard', 'Leading icon', 'Icon only'] : ['紧凑', '标准', '图标与文字', '纯图标']).map(
              (n) => (
                <span key={n}>{n}</span>
              ),
            )}
          </div>
          {buttons.map((row, j) => (
            <div key={row.variant} className="bs-line">
              <b>{en ? enNames[j] : row.name}</b>
              {[0, 1, 2, 3].map((k) => (
                <div key={k}>
                  <small>
                    {
                      (en
                        ? ['Small', 'Standard', 'Leading icon', 'Icon only']
                        : ['紧凑', '标准', '图标与文字', '纯图标'])[k]
                    }
                  </small>
                  <Try row={row} index={j} en={en} small={k === 0} only={k === 3} icon={k === 2} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </SheetGroup>
      <SheetGroup kind="meaning" en={en} title={en ? 'Action and emphasis' : '操作含义与强调程度'}>
        <div className="bs-matrix bs-tones">
          <div className="bs-line bs-legend">
            <span />
            {(en ? ['Solid', 'Tint', 'Outline', 'Quiet'] : ['实底', '浅底', '描边', '透明']).map((text) => (
              <span key={text}>{text}</span>
            ))}
          </div>
          {meaning.map(([tone, zh, english], index) => (
            <div key={tone} className="bs-line">
              <b>{en ? tone : ['成功', '警示', '危险'][index]}</b>
              {weights.map((variant, i) => (
                <div key={variant}>
                  <small>{(en ? ['Solid', 'Tint', 'Outline', 'Quiet'] : ['实底', '浅底', '描边', '透明'])[i]}</small>
                  <Button variant={variant} tone={tone}>
                    {en ? english : zh}
                  </Button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </SheetGroup>
      <SheetGroup kind="states" en={en} title={en ? 'Interaction states' : '交互状态'}>
        <div className="bs-matrix" inert>
          <div className="bs-line bs-legend">
            <span />
            {buttonStates.map(([key, zh], k) => (
              <span key={key}>{en ? states[k] : zh}</span>
            ))}
          </div>
          {buttons.map((row, j) => (
            <div key={row.variant} className="bs-line">
              <b>{en ? enNames[j] : row.name}</b>
              {buttonStates.map(([key, zh], k) => (
                <div key={key}>
                  <small>{en ? states[k] : zh}</small>
                  <Button
                    variant={row.variant}
                    data-fu-preview={key}
                    loading={key === 'loading'}
                    disabled={key === 'disabled'}
                  >
                    {(en ? enLabels : zhLabels)[j]}
                  </Button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </SheetGroup>
    </div>
  )
}
