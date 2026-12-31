import { PageTransition } from '@/components/fastui/motion-navigation'

export function Example({ en = false } = {}) {
  return (
    <PageTransition
      label={en ? 'Setup' : '设置步骤'}
      previous={en ? 'Back' : '返回上一步'}
      next={en ? 'Next' : '继续下一步'}
      pages={[
        {
          id: 'name',
          title: en ? 'Workspace' : '工作区',
          content: <input className="fu-field fu-edit" defaultValue="Studio" aria-label={en ? 'Name' : '工作区名称'} />,
        },
        {
          id: 'platform',
          title: en ? 'Platform' : '平台',
          content: (
            <select className="fu-field fu-edit" aria-label={en ? 'Platform' : '选择平台'}>
              <option>Web</option>
              <option>Mobile</option>
            </select>
          ),
        },
        { id: 'end', title: en ? 'Ready' : '设置完成', content: en ? 'Draft ready' : '已保留本次输入' },
      ]}
    />
  )
}
