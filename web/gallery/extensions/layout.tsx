import { Layout } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <Layout header={en ? 'Workspace' : '工作区'} aside={en ? 'Project' : '项目'} footer="FastUI">
      {en ? 'Overview' : '概览'}
    </Layout>
  )
}
