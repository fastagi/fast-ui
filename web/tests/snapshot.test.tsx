import { createRef } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { toBlob } from 'html-to-image'
import { defaults } from '../gallery/theme-design'
import { designContext, Snapshot } from '../gallery/ui/snapshot'
import { setLanguage } from '../gallery/locale'
import { library, findComponents } from '../gallery/library'
import { descriptions } from '../gallery/descriptions'

vi.mock('html-to-image', () => ({ toBlob: vi.fn() }))

afterEach(() => {
  setLanguage('zh-CN')
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

test('handoff describes only the chosen frame and current theme', () => {
  const context = designContext('Button', { ...defaults, theme: 'swiss', material: 2, dark: true }, 360, 276, '/components/button', true)
  expect(context).toContain('360 × 276')
  expect(context).toContain('swiss · dark · 100% · glass')
  expect(context).toContain('Control radius 5px')
  expect(findComponents('free slots').some((item) => item.href === '/components/capacity-bar')).toBe(true)
  expect(Object.keys(descriptions).sort()).toEqual(library.map((row) => row.href).sort())
})

test('never renders protected previews to a canvas', async () => {
  const user = userEvent.setup()
  const ref = createRef<HTMLDivElement>()
  render(<><div ref={ref}><input type="password" /></div><Snapshot target={ref} title="输入" name="Field" /></>)
  await user.click(screen.getByRole('button', { name: '截图给 AI' }))
  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(toBlob).not.toHaveBeenCalled()
})

test('the preview excludes surrounding content, keeps a download fallback and restores focus', async () => {
  setLanguage('en')
  const user = userEvent.setup()
  const ref = createRef<HTMLDivElement>()
  const image = new Blob(['sample'], { type: 'image/png' })
  vi.mocked(toBlob).mockResolvedValue(image)
  const create = vi.fn(() => 'blob:preview')
  const revoke = vi.fn()
  vi.stubGlobal('URL', class extends URL { static createObjectURL = create; static revokeObjectURL = revoke })
  try {
    render(<><aside>outside</aside><div ref={ref}>sample</div><Snapshot target={ref} title="Button" name="Button" /></>)
    vi.spyOn(ref.current!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 360, 276))
    const trigger = screen.getByRole('button', { name: 'Capture for AI' })
    await user.click(trigger)
    expect((await screen.findByRole('link')).getAttribute('download')).toBe('FastUI-Button.png')
    expect(vi.mocked(toBlob).mock.calls[0][0]).toBe(ref.current)
    const clone = vi.mocked(toBlob).mock.calls[0][1]!.onCloneNode!
    const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    art.innerHTML = '<defs><g id="shape"><circle /><rect fill="red" /></g></defs><use href="#shape" fill="white" />'
    for (const element of art.querySelectorAll<SVGElement>('g, circle, rect, use')) {
      const copy = element.cloneNode() as SVGElement
      copy.style.fill = element.getAttribute('fill') ?? 'black'
      clone(element, copy)
      expect(copy.style.fill).toBe(element.getAttribute('fill') ?? '')
    }
    expect(create).toHaveBeenCalledWith(image)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(revoke).toHaveBeenCalledWith('blob:preview')
  } finally { vi.unstubAllGlobals() }
})
