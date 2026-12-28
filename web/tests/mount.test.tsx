import { expect, test } from 'vitest'
import { catalogPath, publicPath } from '../gallery/mount'

test('mounted URLs round-trip without claiming sibling routes', () => {
  for (const route of ['/', '/kit?collection=motion', '/screens/tasks?preview=1', '/components/button', '/spec#button-states', '/r/button.json']) {
    expect(catalogPath(publicPath(route, '/library'), '/library')).toBe(route)
    expect(publicPath(route, '')).toBe(route)
  }
  expect(catalogPath('/library-tools', '/library')).toBe('/library-tools')
  expect(publicPath('https://example.com', '/library')).toBe('https://example.com')
  expect(publicPath('#section', '/library')).toBe('#section')
})
