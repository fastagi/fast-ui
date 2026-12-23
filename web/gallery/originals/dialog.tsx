import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { Checkbox } from '@/components/affectui/checkbox-clean'
import { AlertDialog, Dialog } from '@/components/affectui/dialog-clean'
import { TextField } from '@/components/affectui/text-field-clean'
import { defineOriginal } from '../originals'

const log = [
  ['读取任务说明', '确认目标是让登录失败时显示具体原因。'],
  ['查找相关代码', '找到登录接口、会话管理和错误提示三处代码。'],
  ['修改登录接口', '密码错误和账号锁定返回不同的错误码。'],
  ['更新页面提示', '每种错误码对应一句清楚的说明。'],
  ['补充测试', '新增 3 条测试，覆盖密码错误、账号锁定和网络超时。'],
  ['运行全部测试', '128 条测试全部通过，用时 48 秒。'],
  ['检查代码风格', '没有发现问题。'],
  ['部署到预览环境', '预览地址已更新，页面可以正常打开。'],
  ['请求审查', '已提交合并请求，等待确认。'],
]

function Demo() {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [viewing, setViewing] = useState(false)
  const [note, setNote] = useState('打开一个试试')

  const create = () => {
    if (!name.trim()) return
    setNote(`已创建「${name.trim()}」`)
    setName('')
    setCreating(false)
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        <Dialog
          open={creating}
          onOpenChange={setCreating}
          trigger={<Button>新建任务</Button>}
          title="新建任务"
          description="创建后智能体会马上开始。"
          closeLabel="关闭"
          footer={
            <>
              <Button variant="secondary" onClick={() => setCreating(false)}>取消</Button>
              <Button disabled={!name.trim()} onClick={create}>创建</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <TextField label="任务名称" placeholder="例如：补齐支付模块测试" value={name} onChange={(e) => setName(e.target.value)} />
            <Checkbox label="合并前需要我确认" defaultChecked />
          </div>
        </Dialog>
        <Dialog
          open={viewing}
          onOpenChange={setViewing}
          trigger={<Button variant="secondary">查看执行记录</Button>}
          title="执行记录"
          description="升级登录接口，共 9 步"
          size="lg"
          closeLabel="关闭"
          footer={<Button variant="secondary" onClick={() => setViewing(false)}>知道了</Button>}
        >
          <ol className="m-0 flex list-none flex-col gap-5 p-0">
            {log.map(([title, text], i) => (
              <li key={title}>
                <p className="m-0 font-medium">{i + 1}. {title}</p>
                <p className="m-0 mt-1">{text}</p>
              </li>
            ))}
          </ol>
        </Dialog>
        <AlertDialog
          trigger={<Button variant="secondary">发布版本</Button>}
          title="发布到生产环境？"
          description="所有用户会在几分钟内看到新版本。"
          confirmLabel="发布"
          cancelLabel="取消"
          onConfirm={() => setNote('已开始发布')}
        />
        <AlertDialog
          danger
          trigger={<Button variant="destructive">删除智能体</Button>}
          title="删除审查智能体？"
          description="它的设置和运行记录会一起删除，不能恢复。"
          confirmLabel="删除"
          cancelLabel="取消"
          onConfirm={() => new Promise<void>((resolve) => setTimeout(() => { setNote('已删除审查智能体'); resolve() }, 1500))}
        />
      </div>
      <p role="status" className="m-0 text-[13px] leading-5 text-[var(--fu-ink-2)]">{note}</p>
    </div>
  )
}

export default defineOriginal({
  slug: 'dialog',
  name: 'Dialog',
  title: '对话框',
  summary: '盖在页面上的窗口，内容长时在里面滚动，手机上从底部滑出，另有一种专门用来确认危险操作。',
  render: () => <Demo />,
  code: `import { useState } from 'react'
import { Button } from '@/components/affectui/button-clean'
import { AlertDialog, Dialog } from '@/components/affectui/dialog-clean'
import { TextField } from '@/components/affectui/text-field-clean'

export function Example() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        trigger={<Button>新建任务</Button>}
        title="新建任务"
        description="创建后智能体会马上开始。"
        closeLabel="关闭"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
            <Button disabled={!name.trim()} onClick={() => setOpen(false)}>创建</Button>
          </>
        }
      >
        <TextField label="任务名称" value={name} onChange={(e) => setName(e.target.value)} />
      </Dialog>
      <AlertDialog
        danger
        trigger={<Button variant="destructive">删除智能体</Button>}
        title="删除审查智能体？"
        description="它的设置和运行记录会一起删除，不能恢复。"
        confirmLabel="删除"
        cancelLabel="取消"
        onConfirm={() => console.log('已删除')}
      />
    </div>
  )
}`,
})
