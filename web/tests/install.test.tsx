import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { docItems, exampleItems, installCommand } from '../gallery/site'
import { docs } from '../gallery/catalog'
import { Install } from '../gallery/ui/install'

afterEach(() => vi.unstubAllGlobals())

test('examples add their own imports without duplicate names or unrelated packages', () => {
  expect(docItems(docs.get('field')!)).toEqual(expect.arrayContaining(['field', 'select', 'button']))
  const items = exampleItems('dialog-clean', [
    "import { Dialog } from '@/components/kit/dialog-clean'",
    "import { Button } from '@/components/kit/button-clean'",
    "import { Plus } from 'lucide-react'",
    "import { Input } from '@/components/kit/text-field-clean'",
  ].join('\n'))
  expect(items).toEqual(['dialog-clean', 'button-clean', 'text-field-clean'])
  const command = installCommand(items, 'npm')
  expect(command.startsWith('npx shadcn@latest add ')).toBe(true)
  expect(command.match(/\/r\//g)).toHaveLength(3)
})

test('manual installation follows every root, deduplicates transitive dependencies and preserves shared files', async () => {
  const user = userEvent.setup()
  const load = vi.fn(async (url: string) => {
    const name = url.slice(3, -5)
    return { ok: true, json: async () => ({
      name, registryDependencies: name === 'theme' ? [] : ['/r/theme.json'],
      files: [{ path: name + '.tsx', content: name }, { path: 'LICENSE', content: 'MIT' }],
    }) }
  })
  vi.stubGlobal('fetch', load)
  render(<Install item={['card','button']} />)
  await user.click(screen.getByRole('button', { name: '手动安装' }))
  const files = within((await screen.findByText('card.tsx')).closest('ul')!)
  expect(files.getByText('button.tsx')).toBeTruthy()
  expect(files.getByText('theme.tsx')).toBeTruthy()
  expect(files.getAllByText('LICENSE')).toHaveLength(1)
  expect(load).toHaveBeenCalledTimes(3)
})
