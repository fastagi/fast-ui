import { useState } from 'react'
import { Pagination } from '@/components/affectui/pagination-clean'
import { defineOriginal } from '../originals'

function Demo() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [logPage, setLogPage] = useState(6)
  const [reviewPage, setReviewPage] = useState(2)
  return (
    <div className="flex w-[600px] max-w-full flex-col gap-7">
      <Pagination
        aria-label="任务列表分页"
        page={page}
        onPageChange={setPage}
        total={1284}
        pageSize={pageSize}
        pageSizes={[25, 50, 100]}
        onPageSizeChange={setPageSize}
      />
      <Pagination aria-label="运行日志分页" page={logPage} onPageChange={setLogPage} pageCount={12} siblings={2} />
      <Pagination aria-label="评审记录分页" page={reviewPage} onPageChange={setReviewPage} total={86} pageSize={10} compact />
      <Pagination aria-label="部署记录分页，加载中" page={1} onPageChange={() => {}} total={140} disabled />
    </div>
  )
}

export default defineOriginal({
  slug: 'pagination',
  name: 'Pagination',
  title: '分页',
  summary: '在长列表里翻页，显示当前范围、页码和每页条数，空间不够时只留范围和箭头。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Pagination } from '@/components/affectui/pagination-clean'

export function Example() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  return (
    <Pagination
      aria-label="任务列表分页"
      page={page}
      onPageChange={setPage}
      total={1284}
      pageSize={pageSize}
      pageSizes={[25, 50, 100]}
      onPageSizeChange={setPageSize}
    />
  )
}`,
})
