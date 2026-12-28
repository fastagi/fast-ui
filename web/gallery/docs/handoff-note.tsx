import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { HandoffNote } from '@/components/fastui/handoff-note'
import { defineDoc } from '../doc'

const gaps = ['窄屏和键盘操作没测', '旧数据还没迁移', '错误提示的文字没定']

function AcceptDemo({ from, to, left, note }: { from: string; to: string; left: number; note: string }) {
  const [accepted, setAccepted] = useState(false)
  return (
    <HandoffNote
      className="w-full max-w-[400px]"
      from={{ name: from || '前端员工' }}
      to={{ name: to || '测试员工' }}
      done={['状态改为本地保存']}
      remaining={gaps.slice(0, left)}
      notes={note ? [note] : []}
      footer={
        <Button variant="secondary" aria-live="polite" aria-disabled={accepted} onClick={() => setAccepted(true)}>
          {accepted ? (to || '测试员工') + '已接手' : '确认接手'}
        </Button>
      }
    />
  )
}

export default defineDoc({
  slug: 'handoff-note',
  restartOn: ['from', 'to'],
  source: 'handoff-note',
  summary: '换人接着做时，一眼看到做过什么、还差什么、要注意什么。',
  controls: {
    from: { type: 'text', label: '谁交出', default: '前端员工' },
    to: { type: 'text', label: '交给谁', default: '测试员工' },
    left: { type: 'number', label: '还差几件', default: 1, min: 0, max: 3 },
    note: { type: 'text', label: '注意事项', default: '旧数据没有版本号' },
  },
  render: (v) => <AcceptDemo {...v} />,
  code: ({ from, to, left, note }) => `import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { HandoffNote } from '@/components/fastui/handoff-note'

export function Example() {
  const [accepted, setAccepted] = useState(false)

  function acceptHandoff() {
    setAccepted(true)
  }

  return (
    <HandoffNote
      from={{ name: ${JSON.stringify(from || '前端员工')} }}
      to={{ name: ${JSON.stringify(to || '测试员工')} }}
      done={['状态改为本地保存']}
      remaining={${JSON.stringify(gaps.slice(0, left))}}
      notes={${JSON.stringify(note ? [note] : [])}}
      footer={
        <Button variant="secondary" aria-live="polite" aria-disabled={accepted} onClick={acceptHandoff}>
          {accepted ? ${JSON.stringify((to || '测试员工') + '已接手')} : '确认接手'}
        </Button>
      }
    />
  )
}`,
  thumb: () => <HandoffNote className="w-full" from={{ name: '前端员工' }} to={{ name: '测试员工' }} title="前端交给测试" done={['状态改为本地保存']} remaining={['窄屏和键盘没测']} />,
  examples: [
    {
      title: '人交给员工',
      note: '人用圆形头像，员工用圆角方形，不看名字也分得清。',
      render: () => <HandoffNote className="w-full max-w-[400px]" from={{ name: '王磊', kind: 'person' }} to={{ name: '后端员工' }} done={['接口字段已经定好']} remaining={[]} notes={['先别动线上数据']} />,
      code: `import { HandoffNote } from '@/components/fastui/handoff-note'

export function Example() {
  return (
    <HandoffNote
      from={{ name: '王磊', kind: 'person' }}
      to={{ name: '后端员工' }}
      done={['接口字段已经定好']}
      remaining={[]}
      notes={['先别动线上数据']}
    />
  )
}`,
    },
  ],
  api: [{ component: 'HandoffNote', props: [
    { name: 'from', type: 'HandoffParty', description: '必填。谁交出去，写 name，可选 kind、initial、src。' },
    { name: 'to', type: 'HandoffParty', description: '必填。谁接手，写法同上。' },
    { name: 'title', type: 'ReactNode', description: '标题。不传时写成“谁交给谁”。' },
    { name: 'done', type: 'readonly string[]', default: '[]', description: '已经做完的事。空的时候不显示这一行。' },
    { name: 'remaining', type: 'readonly string[]', description: '必填。还差的事。空列表会显示“没有遗留”。' },
    { name: 'notes', type: 'readonly string[]', default: '[]', description: '接手前要知道的坑。空的时候不显示这一行。' },
    { name: 'labels', type: '{ done?, remaining?, notes?, nothingLeft?: string }', description: '替换“已做”“还差”“注意”“没有遗留”。前三个保持两个字。' },
    { name: 'description', type: 'ReactNode', description: '标题下面的一行淡色文字。' },
    { name: 'action', type: 'ReactNode', description: '右上角的位置。' },
    { name: 'footer', type: 'ReactNode', description: '底部的位置，比如确认接手的按钮。' },
  ] }],
  whenToUse: ['一个员工做完自己的部分，交给下一个', '换人或换设备继续做同一件事'],
  whenNot: ['只是告诉人做完了，用 Message', '要判断合不合格，用 CheckList'],
  forAgents: ['remaining 必须传。没有遗留就传空数组，不要省略', '每条写一件事，一句话说完', '没验证过的事放 remaining，不要写进 done', 'notes 只写会让下一个人踩坑的事'],
})
