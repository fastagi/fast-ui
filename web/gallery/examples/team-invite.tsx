'use client'

import { TeamInvite } from '@/components/kit/team-invite-kit'

const avatar = (letter: string, color: string) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${color}"/><text x="32" y="43" fill="white" text-anchor="middle" font-family="sans-serif" font-size="32">${letter}</text></svg>`,
)

export function Example({ en = false }: { en?: boolean } = {}) {
  return <TeamInvite label={en ? 'Design and development invite QA' : '设计和开发邀请测试加入团队'} avatars={[
    { name: en ? 'Design' : '设计', src: avatar('D', '#4b62ae') },
    { name: en ? 'Dev' : '开发', src: avatar('E', '#317666') },
    { name: en ? 'QA' : '测试', src: avatar('Q', '#965c3c') },
  ]} />
}
