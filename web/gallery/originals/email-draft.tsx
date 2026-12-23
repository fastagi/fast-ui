import { EmailDraft, type DraftContact, type DraftTone } from '@/components/affectui/email-draft-clean'
import { defineOriginal } from '../originals'

const contacts: DraftContact[] = [
  { name: '支付业务组', email: 'payments@example.com' },
  { name: '测试负责人', email: 'qa@example.com' },
  { name: '值班工程师', email: 'oncall@example.com' },
]

const tones: DraftTone[] = [
  { id: 'friendly', label: '亲切', body: (to) => `${to.name}，你好！退款接口的升级已经通过审查，准备在周四 20:00 上线。预计 15 分钟完成，期间退款会排队处理，不会丢单。上线前想再看一眼的话，改动都在这里：` },
  { id: 'short', label: '简短', body: (to) => `${to.name}，退款接口周四 20:00 上线，约 15 分钟，期间退款排队处理。详情：` },
  { id: 'formal', label: '正式', body: (to) => `致${to.name}：退款接口升级定于周四 20:00 发布，预计持续 15 分钟。发布期间退款请求将进入队列，发布完成后自动处理。请在周四 18:00 前确认以下发布计划：` },
]

function Demo() {
  return (
    <div className="w-[480px] max-w-full">
      <EmailDraft
        reference="REL-208"
        account="退款接口升级"
        amount="12 个文件"
        status="周四上线"
        agent="发布助手"
        contacts={contacts}
        attachment="发布计划.pdf"
        tones={tones}
        link={{ label: '查看发布计划', href: 'https://example.com/releases/208' }}
      />
    </div>
  )
}

export default defineOriginal({
  slug: 'email-draft',
  name: 'EmailDraft',
  title: '邮件草稿',
  summary: '智能体写好的邮件，由人换收件人、换语气、改正文，再决定发送还是丢弃。',
  render: () => <Demo />,
  code: `import { EmailDraft } from '@/components/affectui/email-draft-clean'

export function Example() {
  return (
    <EmailDraft
      reference="REL-208"
      account="退款接口升级"
      amount="12 个文件"
      status="周四上线"
      agent="发布助手"
      contacts={[
        { name: '支付业务组', email: 'payments@example.com' },
        { name: '测试负责人', email: 'qa@example.com' },
      ]}
      attachment="发布计划.pdf"
      tones={[
        { id: 'friendly', label: '亲切', body: (to) => to.name + '，你好！退款接口准备在周四 20:00 上线，改动都在这里：' },
        { id: 'short', label: '简短', body: (to) => to.name + '，退款接口周四 20:00 上线。详情：' },
      ]}
      link={{ label: '查看发布计划', href: 'https://example.com/releases/208' }}
      onSend={(email) => console.log(email.to.email, email.body, email.attachment)}
      onDiscard={() => console.log('已丢弃')}
    />
  )
}`,
})
