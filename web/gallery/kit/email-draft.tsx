import { defineKit } from '../kit'
import { EmailDraftExample } from '../examples/email-draft'
import code from '../examples/email-draft.tsx?raw'

export default defineKit({
  slug: 'email-draft',
  name: 'EmailDraft',
  title: '邮件草稿',
  summary: '智能体写好的邮件，由人换收件人、换语气、改正文，再决定发送还是丢弃。',
  render: () => <EmailDraftExample />,
  code,
})
