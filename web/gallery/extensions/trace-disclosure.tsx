import { TraceDisclosure } from '@/components/fastui/interaction'

export function Example({ en = false } = {}) {
  return (
    <TraceDisclosure
      title={en ? 'Checks passed' : '检查通过'}
      summary={en ? '3 steps · 4.2s' : '3 个步骤 · 4.2 秒'}
      steps={[
        { label: en ? 'Read changes' : '读取变更', time: '0.3s' },
        { label: en ? 'Type check' : '检查类型', time: '1.2s' },
        { label: en ? 'Run tests' : '执行测试', time: '2.7s' },
      ]}
    />
  )
}
