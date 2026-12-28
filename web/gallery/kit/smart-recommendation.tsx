import { defineKit } from '../kit'
import { SmartRecommendationExample } from '../examples/smart-recommendation'
import code from '../examples/smart-recommendation.tsx?raw'

export default defineKit({
  slug: 'smart-recommendation',
  name: 'SmartRecommendation',
  title: '智能推荐',
  summary: '给出一个推荐方案、理由和把握程度，可以换成别的方案，接受后还能撤销。',
  render: () => <SmartRecommendationExample />,
  code,
})
