import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

// jsdom has no layout or media queries; Radix and the components only need these to exist.
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.releasePointerCapture ??= () => {}
globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof IntersectionObserver

// jsdom does not implement SVG path measurement. Geometry is checked in a browser.
const path = SVGElement.prototype as SVGElement & Partial<Pick<SVGPathElement, 'getTotalLength' | 'getPointAtLength'>>
path.getTotalLength ??= () => 100
path.getPointAtLength ??= (x) => new DOMPoint(x, 0)
Element.prototype.scrollTo ??= () => {}
