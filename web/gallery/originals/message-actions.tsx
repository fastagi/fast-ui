import { useEffect, useRef, useState } from 'react'
import { MessageActions, MessageText } from '@/components/affectui/message-actions-clean'
import { defineOriginal } from '../originals'

const answers = [
  '部署失败是因为预发环境缺少 REFUND_QUEUE_URL 这个变量。补上变量后重新部署就可以，代码不用改。',
  '原因找到了：新版本启动时会读取 REFUND_QUEUE_URL，但预发环境没有配置，所以健康检查一直不通过。建议先补上变量再部署，然后在启动检查里加一条提示，下次缺变量时会直接报出名字。',
  '预发环境少配了一个变量 REFUND_QUEUE_URL，服务起不来，部署就被回滚了。生产环境已经有这个变量，不受影响。',
]

// "Other" is the component's own key for the free text field, so it stays in English.
const reasons = ['不准确', '太长了', '没按要求做', 'Other']

function Demo() {
  const [versions, setVersions] = useState(answers.slice(0, 1))
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const regenerate = () => {
    if (busy) return
    setBusy(true)
    timer.current = window.setTimeout(() => {
      setVersions([...versions, answers[versions.length % answers.length]])
      setVersion(versions.length)
      setBusy(false)
    }, 1400)
  }

  return (
    <div data-ui-message className="grid w-[460px] max-w-full gap-2 text-[14px] leading-6">
      <MessageText version={version}>{versions[version]}</MessageText>
      <MessageActions
        label="回答操作"
        text={versions[version]}
        versions={versions}
        version={version}
        onVersionChange={setVersion}
        regenerating={busy}
        onRegenerate={regenerate}
        reasons={reasons}
        speakDuration={5000}
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'message-actions',
  name: 'MessageActions',
  title: '消息操作',
  summary: '放在智能体回答下面的一排按钮，可以复制、重新生成、切换版本、评价和朗读。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { MessageActions, MessageText } from '@/components/affectui/message-actions-clean'

export function Example() {
  const [versions, setVersions] = useState(['部署失败是因为预发环境缺少一个变量，补上后重新部署就可以。'])
  const [version, setVersion] = useState(0)
  return (
    <div data-ui-message>
      <MessageText version={version}>{versions[version]}</MessageText>
      <MessageActions
        label="回答操作"
        text={versions[version]}
        versions={versions}
        version={version}
        onVersionChange={setVersion}
        onRegenerate={() => {
          setVersions([...versions, '预发环境少配了一个变量，服务起不来，部署就被回滚了。'])
          setVersion(versions.length)
        }}
        reasons={['不准确', '太长了', '没按要求做', 'Other']}
        onFeedback={(kind, reason) => console.log(kind, reason)}
      />
    </div>
  )
}`,
})
