import { useState } from 'react'
import { DefectNote } from '@/components/fastui/defect-note'
import { attrs, defineDoc } from '../doc'

function Demo({ recorded, destination, ...rest }: { title: string; impact: string; destination: string; recorded: boolean; acceptedBy: string }) {
  const [saved, setSaved] = useState(recorded ? destination : '')
  const save = async (text: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    setSaved(text)
  }
  return <DefectNote className="w-full max-w-[440px]" {...rest} destination={saved} onSave={save} />
}

const sample = { title: '窄屏下按钮会换行', impact: '375 宽度出现，不影响操作。', destination: '已建问题 #14，下个版本处理。' }

export default defineDoc({
  slug: 'defect-note',
  restartOn: ['recorded', 'destination'],
  source: 'defect-note',
  summary: '接受一个缺陷时，写清影响谁、去了哪，免得过两天没人记得。',
  controls: {
    title: { type: 'text', label: '缺陷', default: sample.title },
    impact: { type: 'text', label: '影响', default: sample.impact },
    recorded: { type: 'boolean', label: '已经写了去处', default: true },
    destination: { type: 'text', label: '去处', default: sample.destination },
    acceptedBy: { type: 'text', label: '谁接受的', default: '王磊' },
  },
  render: (v) => <Demo {...v} title={v.title || sample.title} />,
  code: ({ title, impact, recorded, destination, acceptedBy }) => `import { useState } from 'react'
import { DefectNote } from '@/components/fastui/defect-note'

export function Example() {
  // 留空就会请人填写${recorded ? '' : `，比如：${destination}`}
  const [destination, setDestination] = useState(${JSON.stringify(recorded ? destination : '')})

  async function saveDestination(text: string) {
    // 换成你的请求。这里抛错的话，填的字会保留
    await new Promise((resolve) => setTimeout(resolve, 500))
    setDestination(text)
  }

  return (
    <DefectNote${attrs({ title: title || sample.title, impact, acceptedBy }, {}, 4)}
      destination={destination}
      onSave={saveDestination}
    />
  )
}`,
  thumb: () => <DefectNote className="w-full" {...sample} />,
  examples: [
    {
      title: '链接到问题',
      note: '问题已经建好时，把地址传给 href，点去处就能过去。',
      render: () => (
        <div className="grid w-full gap-3">
          <DefectNote
            title="深色下图标偏暗"
            impact="只影响设置页，能看清。"
            destination="问题 #15，交给前端员工"
            href="#issue-15"
            acceptedBy="王磊"
          />
          <p id="issue-15" tabIndex={-1} className="m-0 scroll-mt-24 text-sm text-[var(--fu-ink-2)]">
            #15 · 前端员工将在 v0.4 调整设置图标的对比度，并在深色下复测。
          </p>
        </div>
      ),
      code: `import { DefectNote } from '@/components/fastui/defect-note'

export function Example() {
  return (
    <div className="grid w-full gap-3">
      <DefectNote
        title="深色下图标偏暗"
        impact="只影响设置页，能看清。"
        destination="问题 #15，交给前端员工"
        href="#issue-15"
        acceptedBy="王磊"
      />
      <p id="issue-15" tabIndex={-1} className="m-0 scroll-mt-24 text-sm text-[var(--fu-ink-2)]">
        #15 · 前端员工将在 v0.4 调整设置图标的对比度，并在深色下复测。
      </p>
    </div>
  )
}`,
    },
  ],
  api: [{ component: 'DefectNote', props: [
    { name: 'title', type: 'string', description: '哪里不对，一句话。' },
    { name: 'impact', type: 'string', description: '什么情况下出现，影不影响使用。' },
    { name: 'destination', type: 'string', description: '缺陷去了哪，什么时候处理。不写会提示还没写去处。' },
    { name: 'href', type: 'string', description: '对应问题的地址。' },
    { name: 'acceptedBy', type: 'string', description: '谁决定接受的。' },
    { name: 'onSave', type: '(destination: string) => void | Promise<void>', description: '没有去处时显示输入框。返回 Promise 会显示保存中，失败会保留文字。' },
  ] }],
  whenToUse: ['验收时决定先放过一个小问题', '回头查当时为什么放过'],
  whenNot: ['会丢数据或用不了的问题，应该打回', '还没决定要不要接受，先用 CheckList 让人选'],
  keyboard: [{ keys: 'Enter', action: '在输入框里保存去处' }],
  forAgents: [
    'destination 必须是真实存在的问题或负责人，不要自己编一个编号',
    '没有 destination 时不要把这一条算作已接受',
    '和 CheckList 的 accepted 状态对应，去处同时写进那一条的 note',
  ],
})
