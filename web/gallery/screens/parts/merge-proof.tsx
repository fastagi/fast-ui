import { DiffView } from '@/components/fastui/diff-view'
import { EvidenceViewer } from '@/components/fastui/evidence-viewer'

const patch = `diff --git a/src/notes-form.tsx b/src/notes-form.tsx
--- a/src/notes-form.tsx
+++ b/src/notes-form.tsx
@@ -8,4 +8,6 @@ export function NotesForm({ onAdd }) {
 const [text, setText] = useState('')
 const submit = () => {
-  onAdd(text)
+  const value = text.trim()
+  if (!value) return
+  onAdd(value)
 }
diff --git a/tests/notes-form.spec.ts b/tests/notes-form.spec.ts
--- a/tests/notes-form.spec.ts
+++ b/tests/notes-form.spec.ts
@@ -21,1 +21,5 @@ test('新增事项', async ({ page }) => {
 })
+test('空内容不能提交', async ({ page }) => {
+  await page.getByRole('button', { name: '添加' }).click()
+  await expect(page.getByRole('listitem')).toHaveCount(0)
+})
`

/** What the person checks before merging. */
export const MergeProof = () => (
  <>
    <EvidenceViewer
      defaultOpenId="e2e"
      items={[{
        id: 'e2e', kind: 'test', title: '端到端测试', meta: '5 条，用时 3.4 秒', status: 'passed',
        cases: [
          { name: '新增事项', status: 'passed', duration: '0.8s' },
          { name: '空内容不能提交', status: 'passed', duration: '0.5s' },
          { name: '只有空格也不能提交', status: 'passed', duration: '0.5s' },
          { name: '刷新后还在', status: 'passed', duration: '1.1s' },
          { name: '只用键盘能操作', status: 'passed', duration: '0.5s' },
        ],
      }]}
    />
    <DiffView patch={patch} />
  </>
)
