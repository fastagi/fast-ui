import { Steps } from '@/components/fastui/records'

export function Example({ en = false } = {}) {
  return <Steps items={[en ? 'Prepare' : '准备', en ? 'Review' : '审核', en ? 'Publish' : '发布']} initial={1} />
}
