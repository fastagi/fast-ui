import { Bot, Folder } from 'lucide-react'
import { useState } from 'react'
import { Breadcrumb } from '@/components/affectui/breadcrumb-clean'
import { Button } from '@/components/affectui/button-clean'
import { defineOriginal } from '../originals'

const folders = ['代码仓库', '网页端', '源代码', '组件', '表单', '日期选择']

function Demo() {
  const [run, setRun] = useState(4)
  const [depth, setDepth] = useState(folders.length)
  const trail = ['智能体', '审查智能体', '运行记录', '检查登录接口的改动']
  return (
    <div className="flex w-[460px] max-w-full flex-col gap-6">
      <Breadcrumb
        aria-label="运行记录的位置"
        items={trail.slice(0, run).map((label, i) => ({ label, icon: i === 0 ? <Bot /> : undefined, onClick: () => setRun(i + 1) }))}
      />
      <Breadcrumb
        aria-label="文件位置"
        separator="chevron"
        items={folders.slice(0, depth).map((label, i) => ({ label, icon: i === 0 ? <Folder /> : undefined, onClick: () => setDepth(i + 1) }))}
      />
      <Breadcrumb
        aria-label="任务位置"
        separator="chevron"
        maxItems={3}
        items={[
          { label: '平台组', onClick: () => {} },
          { label: '把历史订单数据迁移到新的存储并校验每一条记录', onClick: () => {} },
          { label: '第二批迁移' },
        ]}
      />
      <Button
        className="self-start"
        size="sm"
        variant="secondary"
        disabled={run === trail.length && depth === folders.length}
        onClick={() => { setRun(trail.length); setDepth(folders.length) }}
      >
        回到最里层
      </Button>
    </div>
  )
}

export default defineOriginal({
  slug: 'breadcrumb',
  name: 'Breadcrumb',
  title: '面包屑',
  summary: '显示当前页面在哪一层，点前面的名字就能回去，层级太多时中间几层收进省略号菜单。',
  render: () => <Demo />,
  code: `import { Breadcrumb } from '@/components/affectui/breadcrumb-clean'

export function Example() {
  return (
    <Breadcrumb
      aria-label="当前位置"
      separator="chevron"
      items={[
        { label: '智能体', href: '/agents' },
        { label: '审查智能体', href: '/agents/review' },
        { label: '运行记录', href: '/agents/review/runs' },
        { label: '检查登录接口的改动' },
      ]}
    />
  )
}`,
})
