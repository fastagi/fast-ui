import { Avatar } from '@/components/kit/avatar-clean'
import { Badge } from '@/components/kit/badge-clean'
import { Button } from '@/components/kit/button-clean'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/kit/card-clean'
import { defineKit } from '../kit'
import { CardExample } from '../examples/card'
import code from '../examples/card.tsx?raw'

export default defineKit({
  slug: 'card',
  name: 'Card',
  title: '卡片',
  summary: '由标题、正文和底栏组成的白色卡片，整张可以点，选中后变成灰底。',
  thumb: () => <Card as="section"><CardHeader icon={<Avatar kind="agent" seed="review" name="审查助手" />} title="审查助手" action={<Badge tone="info" live>运行中</Badge>} /><CardContent>已检查 42 个文件，发现 2 处问题。</CardContent><CardFooter><Button variant="secondary" size="sm">查看报告</Button></CardFooter></Card>,
  render: () => <CardExample />,
  code,
})
