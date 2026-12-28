import { LayerStack } from '@/components/kit/layer-stack-kit'
import { Example } from '../examples/layer-stack'
import code from '../examples/layer-stack.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'layer-stack',
  name: 'LayerStack',
  title: '图层堆叠',
  summary: '切换层级，观察展开距离和活动项标记。',
  thumb: (en) => <LayerStack items={[
    { title: en ? 'Events' : '事件触发', icon: 'bolt' },
    { title: en ? 'Data' : '数据来源', icon: 'database' },
    { title: en ? 'Apps' : '应用集成', icon: 'plug' },
    { title: en ? 'Models' : '模型选择', icon: 'spark' },
    { title: en ? 'Logs' : '运行追踪', icon: 'pulse' },
  ]} className="[&_.ui-lyr-title]:text-[12px]!" />,
  render: (en) => <Example en={en} />,
  code,
})
