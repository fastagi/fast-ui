// Run with Playwright available on NODE_PATH against the local production preview.
const { chromium } = require('playwright')
const { readdirSync } = require('node:fs')
const assert = require('node:assert/strict')
const origin = process.argv[2] || 'http://localhost:5198'
assert(['localhost', '127.0.0.1'].includes(new URL(origin).hostname))
const routes = ['components', 'kit'].flatMap((section) =>
  readdirSync('dist/' + section, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => '/' + section + '/' + entry.name + '/'),
)
assert(routes.length > 0)
const errors = []
const audited = []
async function inspect(browser) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(15000)
  page.on('pageerror', (err) => errors.push([page.url(), err.message]))
  while (routes.length) {
    const route = routes.shift()
    try {
      await page.setViewportSize({ width: 1366, height: 840 })
      const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' })
      assert.equal(response.status(), 200)
      const sample = page.locator('[data-snapshot-example]').first()
      // SSR already includes the example. The measured width appears only after React mounts.
      await page
        .locator('#main')
        .getByText(/^\d+ px$/)
        .first()
        .waitFor({ state: 'attached' })
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.locator('html.dark').count(), 0)
      const read = () =>
        sample.evaluate((node) => {
          const css = getComputedStyle(node)
          return {
            bg: css.getPropertyValue('--fu-surface'),
            ink: css.getPropertyValue('--aui-ink'),
            accent: css.getPropertyValue('--fu-primary'),
            edge: css.getPropertyValue('--fu-edge'),
            shadow: css.getPropertyValue('--fu-shadow-pop'),
            overflow: document.documentElement.scrollWidth - innerWidth,
            elements: node.childElementCount,
          }
        })
      const before = await read()
      assert(before.elements && before.overflow <= 1, JSON.stringify(before))
      await page.locator('header button[aria-label="换成深色"]').click()
      await page.locator('html.dark').waitFor()
      await page.locator('header button[aria-label="调整主题"]').click()
      const theme = page.locator('#quick-theme')
      for (const name of ['紫藤', '清晰', '悬浮']) await theme.getByRole('button', { name, exact: true }).click()
      await page.keyboard.press('Escape')
      await page.setViewportSize({ width: 390, height: 844 })
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--fu-primary') === '#7450cf')
      assert.equal(await page.getByText(/^预览出错：/).count(), 0)
      const after = await read()
      assert(after.elements && after.overflow <= 1, JSON.stringify(after))
      for (const field of ['bg', 'ink', 'edge', 'shadow', 'accent'])
        assert(before[field] && after[field] && before[field] !== after[field], field)
      audited.push(route)
    } catch (error) {
      errors.push([route, error.message.slice(0, 1000)])
    } finally {
      await page.evaluate(() => localStorage.removeItem('fastui-look'))
    }
  }
  await page.close()
}
;(async () => {
  const browser = await chromium.launch()
  try {
    await Promise.all(Array.from({ length: 3 }, () => inspect(browser)))
    console.log(audited.length, 'components checked in light desktop and customized dark mobile themes')
    if (errors.length) {
      console.error(errors)
      process.exitCode = 1
    }
  } finally {
    await browser.close()
  }
})()
