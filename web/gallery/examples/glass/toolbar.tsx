'use client'

import { useState } from 'react'
import { Bold, Italic, Strikethrough, Underline } from 'lucide-react'
import { GlassBackdrop, type GlassBackdropTone, GlassButton, GlassToolbar } from '@/components/fastui/glass'

export function Example({ tone = 'blue', en = false }: { tone?: GlassBackdropTone; en?: boolean }) {
  const [styles, setStyles] = useState(['Bold'])
  const toggle = (name: string) => setStyles(styles.includes(name) ? styles.filter((s) => s !== name) : [...styles, name])
  return <GlassBackdrop tone={tone}>
    <div className="grid min-w-0 max-w-full grid-cols-1 justify-items-center gap-4">
      <p style={{ fontWeight: styles.includes('Bold') ? 650 : 400, fontStyle: styles.includes('Italic') ? 'italic' : 'normal',
        textDecoration: [styles.includes('Underline') && 'underline', styles.includes('Strikethrough') && 'line-through'].filter(Boolean).join(' ') || 'none' }}>FastUI Studio</p>
      <GlassToolbar label={en ? 'Text formatting' : '文字格式'}>
        {([['Bold', '粗体', Bold], ['Italic', '斜体', Italic], ['Underline', '下划线', Underline], ['Strikethrough', '删除线', Strikethrough]] as const).map(([name, label, Icon]) =>
          <GlassButton variant="secondary" size="icon" key={name} aria-label={en ? name : label} title={en ? name : label} aria-pressed={styles.includes(name)} icon={<Icon />} onClick={() => toggle(name)} />)}
      </GlassToolbar>
    </div>
  </GlassBackdrop>
}
