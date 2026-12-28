import { defineKit } from '../kit'
import { RatingExample } from '../examples/rating'
import code from '../examples/rating.tsx?raw'

export default defineKit({
  slug: 'rating',
  name: 'Rating',
  title: '评分',
  summary: '用星星或赞踩给结果打分，再点一次可以取消，只读时能显示半颗星。',
  render: () => <RatingExample />,
  code,
})
