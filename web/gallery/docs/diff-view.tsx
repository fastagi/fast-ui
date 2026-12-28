import { useState } from 'react'
import { DiffView, type DiffAnchor, type DiffComment } from '@/components/fastui/diff-view'
import { attrs, defineDoc } from '../doc'

const patch = `diff --git a/src/store/notes.ts b/src/store/notes.ts
--- a/src/store/notes.ts
+++ b/src/store/notes.ts
@@ -12,3 +12,6 @@ export function useNotes()
   const items = ref([])
-  function save() {}
+  const KEY = 'notes'
+  function save() {
+    write(KEY, items.value)
+  }
   return { items, save }
`
const longPatch = `${patch}@@ -40,2 +43,2 @@ export function write()
-  localStorage.setItem(key, JSON.stringify(value))
+  try { localStorage.setItem(key, JSON.stringify(value)) } catch (error) { report('交班便签写入失败，请检查浏览器存储空间', { key, size: value.length, error }) }
 }
`
const mixedPatch = `diff --git a/src/Note.vue b/src/ShiftNote.vue
similarity index 96%
rename from src/Note.vue
rename to src/ShiftNote.vue
--- a/src/Note.vue
+++ b/src/ShiftNote.vue
@@ -3,2 +3,2 @@
-  <h1>便签</h1>
+  <h1>交班便签</h1>
   <NoteList />
diff --git a/README.md b/README.md
new file mode 100644
--- /dev/null
+++ b/README.md
@@ -0,0 +1 @@
+# 交班便签
\\ No newline at end of file
diff --git a/public/logo.png b/public/logo.png
Binary files a/public/logo.png and b/public/logo.png differ
`
const first: DiffComment = { id: 'c1', file: 'src/store/notes.ts', side: 'new', line: 15, author: '王磊', body: '写入失败时给个提示' }

function Demo({ long, wrap, commentable, submitLabel }: { long: boolean; wrap: boolean; commentable: boolean; submitLabel: string }) {
  const [comments, setComments] = useState([first])
  const add = async ({ file, side, line }: DiffAnchor, body: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    setComments((all) => [...all, { id: `c${all.length + 1}`, file, side, line, author: '你', body }])
  }
  return <DiffView className="max-w-[640px]" patch={long ? longPatch : patch} wrap={wrap} comments={comments} onComment={commentable ? add : undefined} submitLabel={submitLabel} />
}

export default defineDoc({
  slug: 'diff-view',
  restartOn: ['long'],
  source: 'diff-view',
  summary: '看清改了哪几行，觉得哪行不对，就在那一行旁边直接说。',
  controls: {
    commentable: { type: 'boolean', label: '可以提意见', default: true },
    long: { type: 'boolean', label: '带一行很长的代码', default: false },
    wrap: { type: 'boolean', label: '长行自动换行', default: false },
    submitLabel: { type: 'text', label: '发送按钮文字', default: '发给员工' },
  },
  render: (v) => <Demo {...v} />,
  code: ({ commentable, long, wrap, submitLabel }) => `import { useState } from 'react'
import { DiffView, ${commentable ? 'type DiffAnchor, ' : ''}type DiffComment } from '@/components/fastui/diff-view'

// git diff 的原样输出
const patch = ${JSON.stringify(long ? longPatch : patch)}

const initialComments: DiffComment[] = [
  { id: 'c1', file: 'src/store/notes.ts', side: 'new', line: 15, author: '王磊', body: '写入失败时给个提示' },
]

export function Example() {
  const [comments${commentable ? ', setComments' : ''}] = useState(initialComments)
${commentable ? `
  async function sendComment({ file, side, line }: DiffAnchor, body: string) {
    // 换成你的请求。这里抛错的话，输入框里的字会保留
    await new Promise((resolve) => setTimeout(resolve, 500))
    setComments((all) => [...all, { id: crypto.randomUUID(), file, side, line, author: '你', body }])
  }
` : ''}
  return (
    <DiffView${attrs({ wrap, submitLabel }, { wrap: false, submitLabel: '发给员工' }, 4)}
      patch={patch}
      comments={comments}${commentable ? '\n      onComment={sendComment}' : ''}
    />
  )
}`,
  thumb: () => <DiffView patch={patch} />,
  examples: [
    {
      title: '一次看多个文件',
      note: '改名、新文件、图片这类二进制文件和没有结尾换行的文件都能认出来。',
      render: () => <DiffView patch={mixedPatch} />,
      code: `import { DiffView } from '@/components/fastui/diff-view'

const patch = ${JSON.stringify(mixedPatch)}

export function ChangedFiles() {
  return <DiffView patch={patch} />
}`,
    },
    {
      title: '没有改动',
      render: () => <DiffView patch="" />,
      code: `import { DiffView } from '@/components/fastui/diff-view'

export function Example() {
  return (
    <DiffView patch="" />
  )
}`,
    },
  ],
  api: [
    { component: 'DiffView', props: [
      { name: 'patch', type: 'string', description: 'git diff 的原样输出，一个或多个文件都行。' },
      { name: 'fileName', type: 'string', description: 'patch 里没有文件名时显示的名字。' },
      { name: 'comments', type: 'DiffComment[]', default: '[]', description: '已有的意见，显示在对应行下面。行已经变了的会集中放到最后。' },
      { name: 'onComment', type: '(anchor: DiffAnchor, body: string) => void | Promise<void>', description: '传了才能提意见。返回 Promise 会显示发送中，失败会保留文字。' },
      { name: 'commentLabel', type: 'string', default: "'让员工改这一行'", description: '输入框上面的说明。' },
      { name: 'submitLabel', type: 'string', default: "'发给员工'", description: '发送按钮文字。' },
      { name: 'wrap', type: 'boolean', default: 'false', description: '长行换行。默认横向滚动。' },
      { name: 'maxLines', type: 'number', default: '400', description: '每个文件先显示多少行，剩下的点开再看。' },
    ] },
    { component: 'DiffComment', props: [
      { name: 'id', type: 'string', description: '唯一标识。' },
      { name: 'file', type: 'string', description: '文件路径，不带 a/ 或 b/。' },
      { name: 'side', type: "'old' | 'new'", description: '删除的行用 old，新增和没改的行用 new。' },
      { name: 'line', type: 'number', description: '这一侧的行号。' },
      { name: 'author', type: 'string', description: '谁说的。' },
      { name: 'body', type: 'string', description: '意见内容。' },
    ] },
    { component: 'DiffAnchor', props: [
      { name: 'file', type: 'string', description: '文件路径。' },
      { name: 'side', type: "'old' | 'new'", description: '哪一侧。' },
      { name: 'line', type: 'number', description: '行号。' },
      { name: 'text', type: 'string', description: '这一行的代码，发给员工时一起带上。' },
    ] },
    { component: 'parsePatch', props: [{ name: 'patch', type: 'string', description: '返回 DiffFile[]，想自己算文件数和行数时用。' }] },
  ],
  whenToUse: ['合并前看员工改了什么', '想让员工改某一行，又不想另写一大段说明'],
  whenNot: ['比较界面效果，用 PreviewCompare', '编辑代码，这里只能看和提意见'],
  keyboard: [
    { keys: 'Tab', action: '进入改动，停在第一处改动的行' },
    { keys: '↑ / ↓', action: '换到上一行或下一行' },
    { keys: 'Home / End', action: '到第一行或最后一行' },
    { keys: 'Enter', action: '在这一行提意见，写完再按一次发送' },
    { keys: 'Esc', action: '关掉输入框，写了一半的字还在' },
  ],
  forAgents: [
    'patch 传 unified diff 原文，不要自己拆行，也不要先转成 HTML',
    '保存意见时 file、side、line 三个都要存，只存行号会对错行',
    'onComment 失败就抛错，不要吞掉，组件会保留文字并提示重试',
    '颜色之外还有加减号和朗读文字，改样式时不要去掉',
  ],
})
