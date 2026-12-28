// Typecheck the actual snippets distributed to an agent, without executing any of them.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const examples = new Map()
const problems = []
for (const kind of ['components', 'kit']) {
  const dir = resolve(root, 'dist', kind)
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.md'))) {
    const source = readFileSync(resolve(dir, name), 'utf8')
    const part = source.split(/^## 示例\s*$/m)[1]?.split(/^## (?:源码|参数)\s*$/m)[0] ?? ''
    const files = Array.from(part.matchAll(/^```tsx\r?\n([\s\S]*?)^```\s*$/gm), (match) => match[1])
    if (!files.length) problems.push(kind + '/' + name + ' missing example')
    files.forEach((text, index) => {
      const file = `demo-${kind}-${name.slice(0, -3)}-${index + 1}.tsx`
      examples.set(file, text)
    })
  }
}

// Use the same compiler executable as the Web project. Keep the fixture under the
// project root so imports resolve without a separate install, then remove only that tree.
const scratch = mkdtempSync(resolve(root, '.fastui-examples-'))
try {
  for (const [file, text] of examples) writeFileSync(resolve(scratch, file), text)
  writeFileSync(resolve(scratch, 'tsconfig.json'), JSON.stringify({ extends: '../tsconfig.json', include: ['*.tsx'] }))
  const result = spawnSync(process.execPath, [
    resolve(root, 'node_modules/typescript/bin/tsc'), '--project', scratch, '--noEmit', '--pretty', 'false',
  ], { cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })
  if (result.error) throw result.error
  if (result.status !== 0) problems.push((result.stdout + result.stderr).trim() || 'Compiler terminated')
  console.log(`${examples.size} published TSX examples, ${problems.length ? 'issues found' : 'all passed'}`)
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  }
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
