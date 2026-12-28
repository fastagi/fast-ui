import { defineKit } from '../kit'
import { DialogExample } from '../examples/dialog'
import code from '../examples/dialog.tsx?raw'

export default defineKit({
  slug: 'dialog',
  name: 'Dialog',
  title: '对话框',
  summary: '盖在页面上的窗口，内容长时在里面滚动，手机上从底部滑出，另有一种专门用来确认危险操作。',
  render: () => <DialogExample />,
  code,
})
