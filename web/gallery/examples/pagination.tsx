'use client'

import { useState } from 'react'
import { Pagination } from '@/components/kit/pagination-clean'

const tasks = [
  '核对登录页的键盘操作', '修复设置页布局', '同步组件文档',
  '检查移动端导航', '整理测试报告', '更新依赖版本',
  '导出本周工作摘要', '合并翻译文件', '回放支付流程',
  '检查表单校验', '整理反馈记录', '生成预览链接',
  '核对接口变化', '更新颜色变量', '验证深色模式',
  '检查部署结果', '归档发布记录', '整理下周计划',
]

export function PaginationExample() {
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(3)
  const [mode, setMode] = useState('normal')
  const start = (page - 1) * size

  return (
    <div className="w-full max-w-[660px] rounded-[var(--fu-r-card)] bg-[var(--fu-surface)] text-[length:var(--fu-text)] shadow-[var(--fu-shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h3 className="font-medium">任务记录</h3>
        <select aria-label="分页模式" value={mode} onChange={(e) => setMode(e.target.value)}
          className="cursor-pointer rounded-[var(--fu-r-control)] bg-[var(--fu-bg)] px-2 py-1 text-[length:var(--fu-text-2)] text-[var(--fu-ink-2)]">
          <option value="normal">标准分页</option>
          <option value="compact">紧凑分页</option>
          <option value="count">仅显示页数</option>
          <option value="disabled">禁用分页</option>
        </select>
      </div>
      <ol aria-label="当前页任务" className="m-0 list-none p-0">
        {tasks.slice(start, start + size).map((title, i) => (
          <li key={title} className="flex items-center gap-3 border-t border-[var(--fu-line)] px-4 py-3">
            <span className="font-mono text-xs text-[var(--fu-ink-3)]">UI-{128 - start - i}</span>
            <span className="min-w-0 flex-1 truncate">{title}</span>
          </li>
        ))}
      </ol>
      <div className="border-t border-[var(--fu-line)] p-4">
        <Pagination
          aria-label="任务列表分页"
          page={page}
          onPageChange={setPage}
          total={mode === 'count' ? undefined : tasks.length}
          pageCount={Math.ceil(tasks.length / size)}
          pageSize={size}
          pageSizes={mode === 'normal' ? [3, 6, 9] : undefined}
          onPageSizeChange={setSize}
          compact={mode === 'compact'}
          disabled={mode === 'disabled'}
        />
      </div>
    </div>
  )
}
