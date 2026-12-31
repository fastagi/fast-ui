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
        run: (_, signal, report) =>
          new Promise<void>((resolve, reject) => {
            let step = 0
            report(0)
            const timer = setInterval(() => {
              report(++step * 10)
              if (step === 10) {
                clearInterval(timer)
                resolve()
              }
            }, 150)
            signal.addEventListener(
              'abort',
              () => {
                clearInterval(timer)
                reject(signal.reason)
              },
              { once: true },
            )
          }),
      }}
    />
  )
}
