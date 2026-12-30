import { VideoPlayer } from '@/components/fastui/visuals'

export function Example({ en = false } = {}) {
  return <VideoPlayer label={en ? 'Choose video' : '选择视频'} />
}
