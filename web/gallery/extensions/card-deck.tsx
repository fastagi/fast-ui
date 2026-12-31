import { CardDeck } from '@/components/fastui/motion-gestures'

export function Example({ en = false } = {}) {
  const titles = en ? ['Product design', 'Interaction notes', 'Prototype'] : ['产品设计', '交互笔记', '交付原型']
  return (
    <CardDeck
      label={en ? 'Documents' : '文档'}
      previous={en ? 'Previous card' : '上一张'}
      next={en ? 'Next card' : '下一张'}
      cards={titles.map((title, i) => ({
        id: String(i),
        content: (
          <>
            <small>0{i + 1} / 03</small>
            <strong>{title}</strong>
          </>
        ),
      }))}
    />
  )
}
