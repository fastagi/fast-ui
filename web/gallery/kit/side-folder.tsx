import { SideFolder } from '@/components/kit/side-folder-kit'
import { Example } from '../examples/side-folder'
import code from '../examples/side-folder.tsx?raw'
import { defineKit } from '../kit'

export default defineKit({
  slug: 'side-folder',
  name: 'SideFolder',
  title: '文件夹侧视图',
  summary: '移入指针查看文件探出和封面打开的细节。',
  thumb: (en) => <SideFolder label={en ? 'Folder containing three documents' : '含三份文档的文件夹'} />,
  render: (en) => <Example en={en} />,
  code,
})
