import { Pagination } from '@/components/kit/pagination-clean'
import { PaginationExample } from '../examples/pagination'
import code from '../examples/pagination.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'pagination',
  name: 'Pagination',
  title: '分页',
  summary: '切换页码查看任务，或调整每页条数。切换分页模式可比较窄屏和禁用状态。',
  thumb: () => <Pagination aria-label="任务列表分页" page={2} pageCount={5} onPageChange={() => {}} />,
  render: () => <PaginationExample />,
  code,
})
