import { chromium } from '@playwright/test'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { Catalog } from './catalog.ts'
const publicDir = fileURLToPath(new URL('../apps/client/public/', import.meta.url))
const catalog: Catalog = JSON.parse(await readFile(`${publicDir}/data/projects.json`, 'utf8'))
await mkdir(`${publicDir}/images/repos`, { recursive: true })
const browser = await chromium.launch({ args: ['--mute-audio'] })
const readySelectors: Record<string, string> = { delirium: 'h1', yumetown: 'form', yungfly: 'h1', yungquake: '.leaflet-container', 'yunglab-games': 'h1' }
try {
  for (const repo of catalog.repos) {
    const url = repo.name === 'yunglab-games' ? process.env.YUNGLAB_PREVIEW_URL || repo.pages : repo.pages
    if (!url) { console.warn(`${repo.name}: no deployed homepage; skipping GitHub screenshot`); continue }
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    try {
      await page.route(/\.(mp3|wav|ogg|mp4|webm)(\?|$)/i, route => route.abort())
      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 })
      if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`)
      await page.locator(readySelectors[repo.name] || 'h1').first().waitFor({ state: 'visible', timeout: 30000 })
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode().catch(() => {}))) })
      await page.screenshot({ path: `${publicDir}/images/repos/${repo.name}.png` })
      console.log(`${repo.name}: screenshot saved`)
    } catch (error) { console.warn(`${repo.name}: ${error instanceof Error ? error.message : String(error)}`) }
    finally { await page.close() }
  }
} finally { await browser.close() }
