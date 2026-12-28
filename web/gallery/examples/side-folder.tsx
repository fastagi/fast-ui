'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { SideFolder } from '@/components/kit/side-folder-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid w-full max-w-[440px] justify-items-center gap-2" data-folder-open={open}>
      <style>{`
        [data-folder-open=true] .ui-sf-doc--top { transform: translate(99px, 33px) rotate(5deg) }
        [data-folder-open=true] .ui-sf-doc--middle { transform: translate(97px, 54px) }
        [data-folder-open=true] .ui-sf-doc--bottom { transform: translate(94px, 78px) rotate(7deg) }
        [data-folder-open=true] .ui-sf-front { transform: translateZ(3cqw) rotateY(-14deg) }
      `}</style>
      <SideFolder label={en ? 'Folder containing three documents' : '含三份文档的文件夹'} />
      <Button size="sm" variant="secondary" aria-pressed={open} onClick={() => setOpen(!open)}>
        {en ? 'Keep open' : '保持展开'}
      </Button>
    </div>
  )
}
