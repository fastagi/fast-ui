import { useState } from 'react'
import { Avatar, AvatarGroup } from '@/components/affectui/avatar-clean'
import { Button } from '@/components/affectui/button-clean'
import { defineOriginal } from '../originals'

const reviewers = ['小林', '阿青', '老周', '小满', '阿哲', '小北', '阿宁']

function Demo() {
  const [working, setWorking] = useState(true)
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-4">
        <Avatar name="小林" size={20} />
        <Avatar name="阿青" size={24} />
        <Avatar name="老周" />
        <Avatar name="小满" size={40} />
        <Avatar size={40} />
      </div>
      <div className="flex items-center gap-4">
        <Avatar name="小林" size={40} status="online" aria-label="小林，在线" />
        <Avatar name="阿青" size={40} status="away" aria-label="阿青，离开" />
        <Avatar name="老周" size={40} status="busy" aria-label="老周，忙碌" />
        <Avatar name="平台组" size={40} shape="square" />
        <Avatar name="增长组" size={40} shape="square" />
      </div>
      <div className="flex items-center gap-4">
        <Avatar kind="agent" seed="review" name="审查智能体" size={40} working={working} />
        <Avatar kind="agent" seed="deploy" name="部署智能体" size={40} color="#13b3a0" working={working} />
        <Avatar kind="agent" seed="triage" name="分诊智能体" size={40} color="#a651f0" working={working} />
        <Button size="sm" variant="secondary" onClick={() => setWorking(!working)}>{working ? '暂停工作' : '开始工作'}</Button>
      </div>
      <div className="flex items-center gap-6">
        <AvatarGroup size={24} max={4} aria-label={`${reviewers.length} 位审查人`}>
          {reviewers.map((name) => <Avatar key={name} name={name} />)}
        </AvatarGroup>
        <AvatarGroup max={3} total={128} aria-label="128 位成员">
          {reviewers.slice(0, 3).map((name) => <Avatar key={name} name={name} />)}
        </AvatarGroup>
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'avatar',
  name: 'Avatar',
  title: '头像',
  summary: '人显示照片或名字首字，团队是圆角方块，智能体有自己的像素图案，多个头像可以叠成一组。',
  render: () => <Demo />,
  code: `import { Avatar, AvatarGroup } from '@/components/affectui/avatar-clean'

const reviewers = [
  { id: 'u1', name: '小林' },
  { id: 'u2', name: '阿青' },
  { id: 'u3', name: '老周' },
  { id: 'u4', name: '小满' },
]

export function Example() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <Avatar name="小林" status="online" aria-label="小林，在线" />
      <Avatar name="平台组" shape="square" />
      <Avatar kind="agent" seed="review" name="审查智能体" working />
      <AvatarGroup size={24} max={3} aria-label="4 位审查人">
        {reviewers.map((r) => <Avatar key={r.id} seed={r.id} name={r.name} />)}
      </AvatarGroup>
    </div>
  )
}`,
})
