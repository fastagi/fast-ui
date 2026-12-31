import { AsyncAction } from '@/components/fastui/interaction'

export function Example({ en = false } = {}) {
  return (
    <AsyncAction
      labels={
        en
          ? { idle: 'Publish', pending: 'Publishing', done: 'Published', retry: 'Retry' }
          : { idle: '发布版本', pending: '发布中', done: '已发布', retry: '重试' }
      }
      run={() => new Promise<void>((resolve) => setTimeout(resolve, 950))}
    />
  )
}
