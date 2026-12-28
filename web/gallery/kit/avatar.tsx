import { Avatar, AvatarGroup } from '@/components/kit/avatar-clean'
import { defineKit } from '../kit'
import { AvatarExample, reviewers } from '../examples/avatar'
import code from '../examples/avatar.tsx?raw'

export default defineKit({
  slug: 'avatar',
  name: 'Avatar',
  title: '头像',
  summary: '人显示照片或名字首字，团队是圆角方块，智能体有自己的像素图案，多个头像可以叠成一组。',
  thumb: () => <div className="flex flex-col items-center gap-5"><div className="flex gap-4"><Avatar name="小林" size={40} status="online" /><Avatar name="阿青" size={40} status="away" /><Avatar name="老周" size={40} status="busy" /></div><AvatarGroup size={24} max={4} aria-label="审查人">{reviewers.map((name) => <Avatar key={name} name={name} />)}</AvatarGroup></div>,
  render: () => <AvatarExample />,
  code,
})
