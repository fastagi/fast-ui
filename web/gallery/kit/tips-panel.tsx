import { defineKit } from '../kit'
import { TipsPanelExample } from '../examples/tips-panel'
import code from '../examples/tips-panel.tsx?raw'

export default defineKit({
  slug: 'tips-panel',
  name: 'TipsPanel',
  title: '提示面板',
  summary: '把几条使用提示排成网格，每条带一个操作，做过的会变成完成状态。',
  render: () => <TipsPanelExample />,
  code,
})
