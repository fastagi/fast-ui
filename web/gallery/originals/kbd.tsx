import { Button } from '@/components/affectui/button-clean'
import { Kbd } from '@/components/affectui/kbd-clean'
import { defineOriginal } from '../originals'

const shortcuts: [string, string[]][] = [
  ['打开命令面板', ['mod', 'K']],
  ['运行任务', ['mod', 'enter']],
  ['批准改动', ['mod', 'shift', 'A']],
  ['上一个文件', ['alt', 'up']],
  ['停止运行', ['esc']],
]

function Demo() {
  return (
    <div className="flex w-[340px] max-w-full flex-col items-center gap-5 text-[13px] leading-5">
      <div className="grid w-full gap-2">
        {shortcuts.map(([label, keys]) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <span>{label}</span>
            <span className="flex gap-3">
              <Kbd size="md" platform="mac" keys={keys} />
              <Kbd size="md" platform="other" keys={keys} />
            </span>
          </div>
        ))}
      </div>
      <p className="m-0">按 <Kbd keys="esc" /> 关闭，按 <Kbd>?</Kbd> 查看全部快捷键</p>
      <div className="flex gap-2">
        <Button>运行 <Kbd keys={['mod', 'enter']} /></Button>
        <Button variant="secondary">搜索 <Kbd keys={['mod', 'K']} /></Button>
      </div>
    </div>
  )
}

export default defineOriginal({
  slug: 'kbd',
  name: 'Kbd',
  title: '快捷键',
  summary: '显示一个按键或一组快捷键，自动区分 Mac 和其他系统的写法。',
  render: () => <Demo />,
  code: `import { Kbd } from '@/components/affectui/kbd-clean'

export function Example() {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <span>搜索任务和文件 <Kbd keys={['mod', 'K']} /></span>
      <span>批准改动 <Kbd size="md" keys={['mod', 'shift', 'A']} /></span>
      <span>按 <Kbd keys="esc" /> 关闭</span>
    </div>
  )
}`,
})
