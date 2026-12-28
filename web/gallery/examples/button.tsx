'use client'

import { Check, Copy, Plus, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/kit/button-clean'

export function ButtonExample() {
  const [count, setCount] = useState(2)
  const [saved, setSaved] = useState(2)
  const [busy, setBusy] = useState(false)
  const [details, setDetails] = useState(false)
  const [undo, setUndo] = useState<number>()
  const [notice, setNotice] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  function save() {
    setBusy(true)
    setNotice('正在保存修改')
    timer.current = setTimeout(() => {
      setSaved(count)
      setBusy(false)
      setNotice('已保存到本次预览')
    }, 1200)
  }

  function edit(next: number, message: string) {
    setCount(next)
    setUndo(undefined)
    setNotice(message)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText('验收清单 · ' + count + ' 项检查')
      setNotice('已复制清单摘要')
    } catch { setNotice('无法访问剪贴板，请手动复制摘要') }
  }

  return (
    <div className="flex max-w-full flex-col items-center gap-4 text-sm">
      <div className="flex flex-wrap justify-center gap-2">
        <Button loading={busy} onClick={save}>{busy ? '正在保存' : '保存修改'}</Button>
        <Button variant="secondary" aria-expanded={details} onClick={() => setDetails(!details)}>
          {details ? '收起详情' : '查看详情'}
        </Button>
        <Button variant="ghost" disabled={busy} onClick={() => edit(saved, '已恢复到上次保存的清单')}>取消</Button>
        <Button variant={undo === undefined ? 'destructive' : 'secondary'} icon={undo === undefined ? <Trash2 /> : <Undo2 />}
          disabled={busy || (!count && undo === undefined)} onClick={() => {
            if (undo !== undefined) return edit(undo, '已撤销删除')
            setUndo(count)
            setCount(0)
            setNotice('已清空本地示例，可撤销')
          }}>
          {undo === undefined ? '删除' : '撤销'}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="secondary" icon={<Plus />} disabled={busy} onClick={() => edit(count + 1, '已添加一项检查')}>添加</Button>
        <Button variant="secondary" icon={notice === '已复制清单摘要' ? <Check /> : <Copy />} aria-label="复制清单摘要" onClick={copy} />
        <Button size="lg" variant="secondary" onClick={() => edit(2, '已载入两项示例检查')} disabled={busy}>载入示例</Button>
        <Button variant="secondary" disabled>不可用</Button>
      </div>
      <div className="max-w-full text-center text-[var(--fu-ink-2)]">
        <p>验收清单 · {count} 项检查{saved !== count && ' · 未保存'}</p>
        {details && <p className="mt-1">{count ? '依次检查键盘操作、窄屏布局及新增项目。' : '清单为空，可以添加检查项。'}</p>}
        <p role="status" className="mt-1 min-h-5">{notice}</p>
      </div>
    </div>
  )
}
