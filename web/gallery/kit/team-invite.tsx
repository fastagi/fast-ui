import { Example } from '../examples/team-invite'
import code from '../examples/team-invite.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'team-invite',
  name: 'TeamInvite',
  title: '邀请成员',
  summary: '通过三枚头像表达团队邀请。',
  render: (en) => <Example en={en} />,
  code,
})
