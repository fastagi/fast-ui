import { AudioPlayer } from '@/components/fastui/visuals'

export function Example({ en = false } = {}) {
  return <AudioPlayer label={en ? 'Choose audio' : '选择音频'} />
}
