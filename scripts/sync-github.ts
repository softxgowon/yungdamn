import { mkdir, readdir, stat, copyFile, writeFile, readFile, open } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createReadStream, createWriteStream } from 'node:fs'
import { createGzip } from 'node:zlib'
import { pipeline } from 'node:stream/promises'
import { excluded, mapRepository, escapeHtml } from './catalog.ts'
import type { Catalog, GitHubRepository, Jewel, ProjectFile } from './catalog.ts'
import type { Dirent } from 'node:fs'

const root = fileURLToPath(new URL('../', import.meta.url))
const publicDir = join(root, 'apps/client/public')
const jewelDir = join(publicDir, 'jewelry')
const dataDir = join(publicDir, 'data')
await mkdir(jewelDir, { recursive: true })
await mkdir(dataDir, { recursive: true })

const definitions: [string, string, string, string, string, string][] = [
  ['necklace_rose_moon', 'RoseMoon_Necklace.3dm', 'Rose Moon — ожерелье', 'Rose Moon necklace', 'Ожерелье с камнями на основной цепи и мини-цепочкой рядом с розовой луной.', 'A gemstone-set necklace with a side chain and rose crescent pendant.'],
  ['earrings_rose_moon', 'RoseMoon_Earrings.3dm', 'Rose Moon — серьги', 'Rose Moon earrings', 'Пара серёг с кольцами, цепочками, полумесяцами и каплями.', 'Hoop earrings with chains, rose crescents and pear drops.'],
  ['earrings_orbital_echo', 'Orbital_Echo_Earrings.3dm', 'Orbital Echo — серьги', 'Orbital Echo earrings', 'Орбитальный ювелирный дизайн.', 'Orbital jewelry design.'],
  ['earrings_moonsnake_set', 'MoonSnake_Earrings.3dm', 'Moon Snake — серьги', 'Moon Snake earrings', 'Ювелирный дизайн Moon Snake.', 'Moon Snake jewelry design.'],
  ['bracelet_rapunzel', 'Rapunzel_Bracelets.3dm', 'Рапунцель — браслеты', 'Rapunzel bracelets', 'Комплект браслетов с декоративными деталями.', 'A bracelet set with decorative details.'],
  ['bracelet_moon_set', 'Moon_Bracelet.3dm', 'Purple Moon - браслет', 'Purple Moon bracelet', 'Открытый объёмный серп с фиолетовой вставкой, камнями по внутреннему краю и изогнутыми боковыми элементами на овальной цепочке.', 'An open domed purple crescent with inner-edge stones, curved side ornaments and an oval-link chain.'],
  ['necklace_violet', 'Necklace_VioletDream.3dm', 'Violet Dream — ожерелье', 'Violet Dream necklace', 'Ожерелье в палитре Violet Vignette.', 'Necklace in the Violet Vignette palette.'],
  ['jewelry_set', 'Rose_HandChain_Set.3dm', 'Rose Hand Chain — комплект', 'Rose Hand Chain set', 'Ажурная бабочка, раскрытые завитки с розово-сиреневыми бусинами, кольца и браслет с цветком.', 'An open-wire butterfly, pink-lilac beaded scrolls, rings and a flower bracelet.'],
  ['rings_sylveon', 'Sylveon_Rings.3dm', 'Sylveon — кольца', 'Sylveon rings', 'Дизайн колец Sylveon.', 'Sylveon ring design.'],
  ['ring_jeulia', 'Ring_JERC0478.3dm', 'Mystic Violet - кольцо', 'Mystic Violet ring', '3D-модель кольца.', '3D ring model.'],
  ['ring_zenitsu', 'Ring_Zenitsu.3dm', 'Zenitsu — кольцо', 'Zenitsu ring', 'Дизайн кольца Zenitsu.', 'Zenitsu ring design.']
]

interface SourceFile { path: string; relative: string; name: string; size: number }
async function filesIn(folder: string): Promise<SourceFile[]> {
  const found: SourceFile[] = []
  async function visit(dir: string, rel = ''): Promise<void> {
    let entries: Dirent[]
    try { entries = await readdir(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || ['ref', 'node_modules', 'solid_repair_preview', 'rebuild_preview'].includes(entry.name) || /^(comp_|cap_wrist\.|cap_worn\.)/i.test(entry.name)) continue
      const path = join(dir, entry.name)
      const relative = rel ? `${rel}/${entry.name}` : entry.name
      if (entry.isDirectory()) await visit(path, relative)
      else if (['.3dm', '.png', '.jpg', '.jpeg', '.webp', '.pdf', '.md', '.json'].includes(extname(entry.name).toLowerCase()) && !/before|repaired|autosave|marker|debug|_mk|^mk_|^dbg_|bad|probe|^comp_|^ovl_/i.test(entry.name)) {
        const info = await stat(path)
        found.push({ path, relative, name: entry.name, size: info.size })
      }
    }
  }
  await visit(folder)
  return found
}

let previous: Catalog = { jewels: [], repos: [] }
try { previous = JSON.parse(await readFile(join(dataDir, 'projects.json'), 'utf8')) } catch {}
const jewels: Jewel[] = []
for (const [folder, model, titleRu, titleEn, descRu, descEn] of definitions) {
  // Other projects use the checked-in catalog files when CAD sources are absent.
  const source = join(root, 'assets', folder)
  const available = await filesIn(source)
  const preferred = [...(folder === 'bracelet_moon_set' ? ['cap_top.png'] : []), 'cap_34.png', 'Necklace_Front.png', 'render_full_set.png', 'cap_pair_front.png', 'cap_wrist.png', 'cap_front.png', 'cap_top.png']
  const previewFile = preferred.map(name => available.find(f => f.name === name)).find(Boolean)
  if (!available.some(f => f.name === model) || !previewFile) {
    const cached = previous.jewels.find(j => j.id === folder)
    if (cached) {
      cached.files = cached.files.filter(f => !/(^|\/)(comp_|cap_wrist\.|cap_worn\.)/i.test(f.name))
      const preview = preferred.map(name => cached.files.find(f => f.name === name)).find(Boolean)?.url || cached.preview
      const indexPath = join(publicDir, cached.folder)
      let html = await readFile(indexPath, 'utf8')
      html = html.replaceAll(escapeHtml(cached.title.ru), escapeHtml(titleRu)).replaceAll(escapeHtml(cached.title.en), escapeHtml(titleEn))
      html = html.replace(/(<img\s+src=")[^"]*(")/, (_, start: string, end: string) => `${start}${encodeURIComponent(preview.split('/').pop()!)}${end}`)
      html = html.replace(/<li>.*?<\/li>/g, item => /(?:comp_|cap_wrist\.|cap_worn\.)/i.test(item) ? '' : item)
      await writeFile(indexPath, html)
      jewels.push({ ...cached, title: { ru: titleRu, en: titleEn }, description: { ru: descRu, en: descEn }, preview })
    }
    else console.warn(`Missing local source for ${folder}; no cached entry.`)
    continue
  }
  const relRoot = `jewelry/${folder}`
  await mkdir(join(jewelDir, folder), { recursive: true })
  const mapped: ProjectFile[] = []
  for (const file of available.filter(f => f.name === model || (extname(f.name) !== '.3dm' && (/^(cap_|render_|REPORT|report_|Necklace_|Pendant_)/.test(f.name))))) {
    const targetName = file.relative.replaceAll('/', '__')
    if (file.size > 45_000_000) {
      const gzipPath = join(root, '.cache', `${folder}.3dm.gz`)
      await mkdir(join(root, '.cache'), { recursive: true })
      let cached
      try { cached = await stat(gzipPath) } catch {}
      if (!cached || cached.mtimeMs < (await stat(file.path)).mtimeMs) {
        console.log(`Compressing ${folder} (${Math.round(file.size / 1e6)} MB)…`)
        await pipeline(createReadStream(file.path), createGzip({ level: 6 }), createWriteStream(gzipPath))
      }
      const compressed = await stat(gzipPath)
      const chunkSize = 45_000_000
      const handle = await open(gzipPath, 'r')
      const partNames = []
      try {
        for (let offset = 0, n = 1; offset < compressed.size; offset += chunkSize, n++) {
          const name = `${model}.gz.part${String(n).padStart(3, '0')}`
          const buffer = Buffer.alloc(Math.min(chunkSize, compressed.size - offset))
          await handle.read(buffer, 0, buffer.length, offset)
          await writeFile(join(jewelDir, folder, name), buffer)
          mapped.push({ name, url: `${relRoot}/${name}`, size: buffer.length })
          partNames.push(name)
        }
      } finally { await handle.close() }
      const restore = `import gzip, shutil\nfrom pathlib import Path\np = Path(__file__).resolve().parent\nparts = ${JSON.stringify(partNames)}\narchive = p / ${JSON.stringify(model + '.gz')}\nwith archive.open('wb') as output:\n    for name in parts:\n        with (p / name).open('rb') as source:\n            shutil.copyfileobj(source, output)\nwith gzip.open(archive, 'rb') as source, (p / ${JSON.stringify(model)}).open('wb') as output:\n    shutil.copyfileobj(source, output)\nprint('Restored: ' + ${JSON.stringify(model)})\n`
      await writeFile(join(jewelDir, folder, 'restore-model.py'), restore)
      mapped.push({ name: 'restore-model.py', url: `${relRoot}/restore-model.py`, size: Buffer.byteLength(restore) })
      continue
    }
    await copyFile(file.path, join(jewelDir, folder, targetName))
    mapped.push({ name: file.relative, url: `${relRoot}/${targetName}`, size: file.size })
  }
  const preview = mapped.find(f => f.name === previewFile.relative)
  if (!preview) continue
  const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(titleRu)} — files</title><style>body{background:#24242e;color:#eef1f5;font:16px/1.7 system-ui;max-width:900px;margin:50px auto;padding:20px}a{color:#bab5d9}img{max-width:100%;max-height:400px}li{margin:12px 0}small{color:#aaa}</style><h1>${escapeHtml(titleRu)} / ${escapeHtml(titleEn)}</h1><img src="${encodeURIComponent(previewFile.name)}" alt="${escapeHtml(titleEn)}"><ul>${mapped.map(f => `<li><a download href="${encodeURIComponent(f.url.split('/').pop()!)}">${escapeHtml(f.name)}</a> <small>${(f.size / 1e6).toFixed(1)} MB</small></li>`).join('')}</ul></html>`
  await writeFile(join(jewelDir, folder, 'index.html'), html)
  jewels.push({ id: folder, title: { ru: titleRu, en: titleEn }, category: { ru: 'Ювелирное 3D-моделирование', en: 'Jewelry 3D modeling' }, description: { ru: descRu, en: descEn }, preview: preview.url, folder: `${relRoot}/index.html`, files: mapped })
}

const remote: GitHubRepository[] = []
for (let page = 1; ; page++) {
  const response = await fetch(`https://api.github.com/users/softxgowon/repos?per_page=100&sort=updated&page=${page}`, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'yungdamn-portfolio-sync', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) }, signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`GitHub API failed: ${response.status}`)
  const batch = await response.json() as GitHubRepository[]
  remote.push(...batch)
  if (batch.length < 100) break
}
const repos = remote.filter(r => !excluded.has(r.name.toLowerCase()) && r.name !== process.env.PORTFOLIO_REPO).map(mapRepository)
await writeFile(join(dataDir, 'projects.json'), JSON.stringify({ jewels, repos }, null, 2) + '\n')
console.log(`Synced ${jewels.length} jewelry projects and ${repos.length} GitHub repositories.`)
