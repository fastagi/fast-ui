import { Upload } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  return (
    <Upload
      multiple
      label={en ? 'Select local files' : '选择本地文件'}
      transfer={{
        start: en ? 'Simulate upload' : '模拟上传',
        retry: en ? 'Retry' : '重试',
        cancel: en ? 'Cancel' : '取消',
        done: en ? 'Simulation complete' : '模拟完成，文件仍在本地',
        run: (_, signal) =>
          new Promise<void>((resolve, reject) => {
            const timer = setTimeout(resolve, 1500)
            signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer)
                reject(signal.reason)
              },
              { once: true },
            )
          }),
      }}
    />
  )
}
