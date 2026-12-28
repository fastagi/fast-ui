'use client'

import { useEffect, useRef, useState } from 'react'
import { DecisionInbox } from '@/components/kit/decision-inbox-clean'

export function DecisionInboxExample() {
  const [note, setNote] = useState('本地演示，操作仅更新这份清单。')
  const result = useRef<HTMLParagraphElement>(null)
  const acted = useRef(false)
  useEffect(() => {
    if (acted.current && document.activeElement === document.body) result.current?.focus()
  }, [note])
  return (
    <div className="flex w-[420px] max-w-full flex-col items-center gap-3">
      <DecisionInbox
        onDecide={(decision, answer) => {
          acted.current = true
          setNote(decision.title + ' · ' + decision[answer])
        }}
        decisions={[
          { id: 'deploy', title: '把登录接口的改动部署到生产环境？', detail: '128 条测试通过 · 预览环境已运行 2 小时', primary: '部署', secondary: '再等等' },
          { id: 'migrate', title: '允许智能体修改订单表结构？', detail: '新增 1 个字段 · 不影响现有数据', primary: '允许', secondary: '先看脚本' },
          { id: 'flags', title: '删除 6 个过期的功能开关？', detail: '最近 90 天没有被读取', primary: '删除', secondary: '保留', collapsed: true },
          { id: 'retry', title: '重新运行失败的夜间测试？', detail: '3 条超时 · 预计 12 分钟', primary: '重新运行', secondary: '忽略', collapsed: true },
        ]}
      />
      <p role="status" tabIndex={-1} ref={result} className="text-center text-sm">{note}</p>
    </div>
  )
}
