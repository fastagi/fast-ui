import { useState } from 'react'
import { Input } from '@/components/fastui/field'
import { filterOptions, menuOptionId, SlashMenu, useMenuKeys } from '@/components/fastui/composer-menu'
import { defineDoc } from '../doc'

const commands = [
  { name: '计划', description: '先给方案，不动代码', keywords: 'plan' },
  { name: '验收', description: '按清单检查一遍', keywords: 'review' },
  { name: '停止', description: '停下当前任务', keywords: 'stop' },
]

function PickDemo({ query: initial, label, emptyText }: { query: string; label: string; emptyText: string }) {
  const [text, setText] = useState(initial)
  const [open, setOpen] = useState(true)
  const [picked, setPicked] = useState('')
  const found = filterOptions(commands, text.replace(/^\//, ''))
  const pick = (name: string) => { setPicked(name); setText(''); setOpen(false) }
  const menu = useMenuKeys({ count: found.length, query: text, onPick: (index) => pick(found[index].name), onClose: () => setOpen(false) })

  return (
    <div className="flex w-full max-w-[380px] flex-col gap-2">
      <Input
        role="combobox"
        aria-expanded={open && found.length > 0}
        value={text}
        aria-label="找命令"
        placeholder="输入命令，或英文 plan"
        aria-autocomplete="list"
        aria-controls={open && found.length ? 'commands-menu' : undefined}
        aria-activedescendant={open && found.length ? menuOptionId('commands-menu', menu.active) : undefined}
        onChange={(event) => { setPicked(''); setText(event.target.value); setOpen(true) }}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => { if (open) menu.onKeyDown(event); else if (event.key === 'ArrowDown') setOpen(true) }}
      />
      {open && <SlashMenu id="commands-menu" commands={found} active={menu.active} onActiveChange={menu.setActive} onSelect={(command) => pick(command.name)} label={label} emptyText={emptyText} />}
      <p role="status" className="m-0 min-h-5 px-1 text-[13px] leading-5 text-[var(--fu-ink-2)]">{picked ? `选中了 /${picked}` : ''}</p>
    </div>
  )
}

export default defineDoc({
  slug: 'slash-menu',
  restartOn: ['query'],
  source: 'composer-menu',
  summary: '输入 / 看能用哪些命令，每条都写清会做什么。',
  controls: {
    query: { type: 'text', label: '已经输入的字', default: '' },
    label: { type: 'text', label: '菜单名字（读屏用）', default: '选择命令' },
    emptyText: { type: 'text', label: '没有结果时', default: '没有这个命令' },
  },
  render: (v) => <PickDemo {...v} />,
  code: ({ query, label, emptyText }) => `import { useState } from 'react'
import { Input } from '@/components/fastui/field'
import { filterOptions, menuOptionId, SlashMenu, useMenuKeys } from '@/components/fastui/composer-menu'

const commands = [
  { name: '计划', description: '先给方案，不动代码', keywords: 'plan' },
  { name: '验收', description: '按清单检查一遍', keywords: 'review' },
  { name: '停止', description: '停下当前任务', keywords: 'stop' },
]

export function Example() {
  const [text, setText] = useState(${JSON.stringify(query)})
  const [open, setOpen] = useState(true)
  const [picked, setPicked] = useState('')
  const found = filterOptions(commands, text.startsWith('/') ? text.slice(1) : text)

  function pickCommand(name: string) {
    setPicked(name)
    setText('')
    setOpen(false)
  }

  const menu = useMenuKeys({
    count: found.length,
    query: text,
    onPick: (index) => pickCommand(found[index].name),
    onClose: () => setOpen(false),
  })

  return (
    <div className="flex flex-col gap-2">
      <Input
        role="combobox"
        aria-expanded={open && found.length > 0}
        value={text}
        aria-label="找命令"
        aria-autocomplete="list"
        aria-controls={open && found.length ? 'commands-menu' : undefined}
        aria-activedescendant={open && found.length ? menuOptionId('commands-menu', menu.active) : undefined}
        placeholder="输入命令，或英文 plan"
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setPicked('')
          setText(event.target.value)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (open) menu.onKeyDown(event)
          else if (event.key === 'ArrowDown') setOpen(true)
        }}
      />
      {open && (
        <SlashMenu
          id="commands-menu"
          commands={found}
          active={menu.active}
          onActiveChange={menu.setActive}
          onSelect={(command) => pickCommand(command.name)}
          label={${JSON.stringify(label)}}
          emptyText={${JSON.stringify(emptyText)}}
        />
      )}
      <p role="status">{picked ? '选中了 /' + picked : ''}</p>
    </div>
  )
}`,
  api: [
    { component: 'SlashMenu', props: [
      { name: 'id', type: 'string', description: '必填。输入框要靠它指向当前高亮的一行。' },
      { name: 'commands', type: 'readonly SlashCommand[]', description: '必填。已经筛选好的列表。每项有 name，可选 description 和用来筛选的 keywords。' },
      { name: 'active', type: 'number', description: '必填。高亮第几行，从 0 开始。' },
      { name: 'onActiveChange', type: '(index: number) => void', description: '鼠标移到某一行时调用。' },
      { name: 'onSelect', type: '(command: SlashCommand) => void', description: '必填。点选一行时调用。' },
      { name: 'label', type: 'string', default: "'选择命令'", description: '菜单的名字，给读屏软件用。' },
      { name: 'emptyText', type: 'string', default: "'没有这个命令'", description: '列表为空时显示的文字。' },
    ] },
    { component: 'useMenuKeys', props: [
      { name: 'count', type: 'number', description: '现在有几行。' },
      { name: 'query', type: 'string', description: '筛选文字。变化后高亮回到第一行。' },
      { name: 'onPick', type: '(index: number) => void', description: '按回车选中时调用。' },
      { name: 'onClose', type: '() => void', description: '按 Esc 时调用。' },
    ] },
  ],
  whenToUse: ['在自己的输入框里用 / 打开命令', '命令不多，但需要说明作用'],
  whenNot: ['用 Composer 时不用再接，它已经带了这个菜单', '页面上的普通操作菜单，用 Menu'],
  keyboard: [
    { keys: '↑ / ↓', action: '上下移动，到头会绕回来' },
    { keys: 'Enter', action: '选中高亮的一行' },
    { keys: 'Esc', action: '关掉菜单，文字不变' },
  ],
  forAgents: [
    '焦点一直留在输入框里，菜单只负责显示',
    '先用 filterOptions 筛选，再把结果传进来',
    'useMenuKeys 返回的 onKeyDown 为 true 时，这个按键已经用掉，不要再触发发送',
    '拼音选字时的回车不会选中，自己处理按键时先用 isComposing 判断',
    'name 不带斜杠，菜单会自己加上。description 写结果，不写实现',
  ],
})
