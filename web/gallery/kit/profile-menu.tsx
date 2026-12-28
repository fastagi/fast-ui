import { defineKit } from '../kit'
import { ProfileMenuExample } from '../examples/profile-menu'
import code from '../examples/profile-menu.tsx?raw'

export default defineKit({
  slug: 'profile-menu',
  name: 'ProfileMenu',
  title: '账号菜单',
  summary: '显示当前账号、常用操作和资料设置进度，点下一步会继续推进。',
  render: () => <ProfileMenuExample />,
  code,
})
