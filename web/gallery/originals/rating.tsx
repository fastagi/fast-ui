import { useState } from 'react'
import { Rating } from '@/components/affectui/rating-clean'
import { defineOriginal } from '../originals'

const words = ['还没评分', '很差', '不太好', '一般', '不错', '很好']
const spoken = (value: number, max: number) => `${value} 星，满分 ${max} 星`

function Demo() {
  const [stars, setStars] = useState<number | null>(4)
  const [thumb, setThumb] = useState<'up' | 'down' | null>(null)
  return (
    <div className="flex flex-col items-center gap-6 text-[13px] leading-5 text-[var(--fu-ink-2)]">
      <div className="flex flex-col items-center gap-2">
        <Rating size="lg" aria-label="给这次任务评分" value={stars} onValueChange={setStars} getValueLabel={spoken} />
        <span aria-live="polite">{words[stars ?? 0]}</span>
      </div>
      <div className="flex items-center gap-3">
        <span aria-live="polite">{thumb === 'up' ? '已标记为有帮助' : thumb === 'down' ? '已标记为没帮助' : '这份评审有帮助吗？'}</span>
        <Rating variant="thumbs" aria-label="评价这份评审" value={thumb} onValueChange={setThumb} labels={{ up: '有帮助', down: '没帮助' }} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <span className="flex items-center gap-2"><Rating size="sm" readOnly value={4.5} aria-label="平均 4.5 星，满分 5 星" />4.5，共 128 次</span>
        <Rating aria-label="代码质量" defaultValue={3} getValueLabel={spoken} />
        <Rating disabled aria-label="任务未完成，不能评分" defaultValue={2} getValueLabel={spoken} />
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'rating',
  name: 'Rating',
  title: '评分',
  summary: '用星星或赞踩给结果打分，再点一次可以取消，只读时能显示半颗星。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Rating } from '@/components/affectui/rating-clean'

export function Example() {
  const [stars, setStars] = useState<number | null>(null)
  const [thumb, setThumb] = useState<'up' | 'down' | null>(null)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Rating
        aria-label="给这次任务评分"
        value={stars}
        onValueChange={setStars}
        getValueLabel={(value, max) => \`\${value} 星，满分 \${max} 星\`}
      />
      <Rating
        variant="thumbs"
        aria-label="评价这份评审"
        value={thumb}
        onValueChange={setThumb}
        labels={{ up: '有帮助', down: '没帮助' }}
      />
      <Rating readOnly size="sm" value={4.5} aria-label="平均 4.5 星，满分 5 星" />
    </div>
  )
}`,
})
