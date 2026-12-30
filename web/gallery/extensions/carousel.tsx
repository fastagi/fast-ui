import { Carousel } from '@/components/fastui/visuals'

export function Example({ en = false } = {}) {
  return <Carousel label={en ? 'Project' : '项目'} slides={['Atlas', 'Cloud', 'Studio']} />
}
