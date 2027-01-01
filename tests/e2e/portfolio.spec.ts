import { test, expect } from '@playwright/test'
test('catalog is present before JavaScript and fonts are self-hosted', async ({ page, request }) => {
  const response = await request.get('/projects')
  expect(response.ok()).toBe(true)
  const html = await response.text()
  expect((html.match(/class="jewel-card"/g) || []).length).toBe(11)
  expect((html.match(/class="repo-card"/g) || []).length).toBe(5)
  const externalFonts: string[] = []
  page.on('request', req => { if (/fonts\.(googleapis|gstatic)\.com/.test(req.url())) externalFonts.push(req.url()) })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const fonts = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name).filter(url => url.includes('.woff2')))
  expect(fonts.length).toBeGreaterThan(0)
  expect(fonts.every(url => new URL(url).origin === new URL(page.url()).origin)).toBe(true)
  expect(externalFonts).toEqual([])
})
test('biography includes a GitHub profile link without overflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.bio > div')).toHaveCount(3)
  await expect(page.locator('.bio > div').nth(2).locator('dt')).toHaveText('GitHub')
  const profile = page.locator('.bio').getByRole('link', { name: 'softxgowon', exact: true })
  await expect(profile).toBeVisible()
  await expect(profile).toHaveAttribute('href', 'https://github.com/softxgowon')
  await expect(profile).toHaveAttribute('target', '_blank')
  await expect(profile).toHaveAttribute('rel', 'noopener noreferrer')
  expect(await page.evaluate(() => {
    const bio = document.querySelector('.bio')!.getBoundingClientRect()
    return [...document.querySelectorAll('.bio > div')].every(element => {
      const rect = element.getBoundingClientRect()
      return rect.left >= bio.left && rect.right <= bio.right + 1
    }) && document.documentElement.scrollWidth <= innerWidth
  })).toBe(true)
  await page.goto('about:blank')
})
test('catalog previews show loading feedback and resolve to optimized images', async ({ page }) => {
  await page.goto('/projects')
  const firstPreview = page.locator('.jewel-media .preview-image').first()
  await expect(firstPreview).toBeVisible()
  await expect(firstPreview.locator('img')).toHaveAttribute('src', /-960\.webp/)
  await expect.poll(() => firstPreview.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await expect(firstPreview).toHaveClass(/is-loaded/)
  await page.locator('.repo-art .preview-image').first().scrollIntoViewIfNeeded()
  await expect.poll(() => page.locator('.repo-art .preview-image img').first().evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto('about:blank')
})
test('portrait, language switch, navigation, catalog and files', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('.hero')).toHaveCount(0)
  await expect(page.locator('#about .about-orbit .orbit-scene')).toBeVisible()
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('.chemical-mark')).toHaveCount(2)
  await expect(page.locator('#contacts h2')).toHaveText('04 / КОНТАКТЫ')
  expect(await page.locator('body').innerText()).not.toContain('Привет, я Камилла')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.locator('.portrait img')).toBeVisible()
  await expect.poll(() => page.locator('.portrait img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  const layout = await page.evaluate(() => {
    const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const label = rect('.about-label'), heading = rect('.about-heading h1'), orbit = rect('.about-orbit'), photo = rect('.portrait img')
    const image = document.querySelector<HTMLImageElement>('.portrait img')!
    const titleStyle = getComputedStyle(document.querySelector('h1')!)
    const accentStyle = getComputedStyle(document.querySelector('h1 em')!)
    return {
      photoRatio: photo.width / photo.height,
      naturalRatio: image.naturalWidth / image.naturalHeight,
      above: heading.top - label.bottom,
      below: photo.top - heading.bottom,
      skillsBelow: rect('.skills-grid').top - rect('#skills h2').bottom,
      sameFont: titleStyle.fontFamily === accentStyle.fontFamily,
      accentStyle: accentStyle.fontStyle
    }
  })
  expect(layout.photoRatio).toBeCloseTo(layout.naturalRatio, 2)
  expect(layout.above).toBeCloseTo(18, 0)
  expect(Math.abs(layout.below - layout.skillsBelow)).toBeLessThan(2)
  expect(layout.sameFont).toBe(true)
  expect(layout.accentStyle).toBe('normal')
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('link', { name: 'Works', exact: false }).first().click()
  await expect(page.locator('.jewel-card')).toHaveCount(11)
  await expect(page.locator('.jewel-media .preview-image').first()).toHaveClass(/is-loaded/)
   await expect(page.locator('.repo-card')).toHaveCount(5)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const folder = page.locator('.jewel-links a').filter({ hasText: 'FOLDER / FILES' }).first()
  const response = await page.request.get((await folder.getAttribute('href'))!)
  expect(response.ok()).toBe(true)
  expect(await response.text()).toContain('.3dm')
  await page.getByRole('searchbox').fill('Rose Moon')
  await expect(page.locator('.jewel-card')).toHaveCount(2)
  await expect(page.locator('.repo-card')).toHaveCount(0)
  await page.getByRole('searchbox').fill('')
   await expect(page.getByRole('button', { name: 'Games', exact: true })).toHaveCount(0)
   await page.getByRole('button', { name: 'Web development', exact: true }).click()
   await expect(page.locator('.repo-card')).toHaveCount(5)
  await page.getByRole('button', { name: 'RU', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  expect(errors).toEqual([])
})
