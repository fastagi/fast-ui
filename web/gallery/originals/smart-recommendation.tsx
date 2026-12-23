import { SmartRecommendation, type Recommendation } from '@/components/affectui/smart-recommendation-clean'
import { defineOriginal } from '../originals'

const options: Recommendation[] = [
  { id: 'gradual', label: '分批发布', reason: '这次改动涉及登录。先开放给 10% 的用户，观察半小时，没有异常再全部放开。', signal: 3 },
  { id: 'preview', label: '先发预览环境', reason: '评审人可以先试用一遍，但正式发布会推迟到明天。', signal: 2 },
  { id: 'all', label: '全部发布', reason: '最快上线。如果出现问题，会影响所有正在登录的用户。', signal: 1 },
]

export default defineOriginal({
  slug: 'smart-recommendation',
  name: 'SmartRecommendation',
  title: '智能推荐',
  summary: '给出一个推荐方案、理由和把握程度，可以换成别的方案，接受后还能撤销。',
  render: () => (
    <div className="flex w-[440px] max-w-full justify-center">
      <SmartRecommendation title="推荐的发布方式" options={options} />
    </div>
  ),
  code: `import { SmartRecommendation, type Recommendation } from '@/components/affectui/smart-recommendation-clean'

const options: Recommendation[] = [
  { id: 'gradual', label: '分批发布', reason: '这次改动涉及登录，先开放给 10% 的用户更稳妥。', signal: 3 },
  { id: 'preview', label: '先发预览环境', reason: '评审人可以先试用，但正式发布会推迟。', signal: 2 },
  { id: 'all', label: '全部发布', reason: '最快上线，但出问题会影响所有用户。', signal: 1 },
]

export function Example() {
  return (
    <SmartRecommendation
      title="推荐的发布方式"
      options={options}
      onAccept={(option) => console.log('接受', option.id)}
      onUndo={(option) => console.log('撤销', option.id)}
    />
  )
}`,
})
