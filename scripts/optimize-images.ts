import sharp from 'sharp'
import { readFile, mkdir, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Catalog } from './catalog.ts'

const publicDir = fileURLToPath(new URL('../apps/client/public/', import.meta.url))
const catalog: Catalog = JSON.parse(await readFile(join(publicDir, 'data/projects.json'), 'utf8'))
const sources = new Set(['images/kamilla.jpg', ...catalog.jewels.map(item => item.preview), ...catalog.repos.map(item => item.preview)])
let before = 0, after = 0
for (const source of sources) {
  const input = join(publicDir, source)
  try { before += (await stat(input)).size } catch { continue }
  for (const width of [480, 960]) {
    const output = join(publicDir, 'images/previews', source.replace(/\.[^.]+$/, `-${width}.webp`))
    await mkdir(dirname(output), { recursive: true })
    await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(output)
    if (width === 960) after += (await stat(output)).size
  }
}
console.log(`Preview images: ${(before / 1e6).toFixed(2)} MB originals → ${(after / 1e6).toFixed(2)} MB (960px WebP); originals preserved.`)
