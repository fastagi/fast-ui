import { Icon } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <div className="fu-flow">
      {[16, 20, 24].map((size) => (
        <Icon size={size} key={size} label={en ? 'Layers' : '图层'}>
          <path d="M3 8 12 3 21 8 12 13Z M3 12 12 17 21 12 M3 16 12 21 21 16" />
        </Icon>
      ))}
    </div>
  )
}
