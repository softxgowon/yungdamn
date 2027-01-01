import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { excluded, mapRepository, escapeHtml } from '../scripts/catalog.mjs'
const publicDir = fileURLToPath(new URL('../apps/client/public/', import.meta.url))
test('excluded repositories include the postsap spelling variant', () => {
  for (const name of ['hanadoki-shop', 'vetsoft', 'postsap', 'postsapp']) assert.ok(excluded.has(name))
})
test('Pages links exist only when enabled', () => {
  assert.equal(mapRepository({ name: 'example', has_pages: false }).pages, null)
  assert.equal(mapRepository({ name: 'example', has_pages: true }).pages, 'https://softxgowon.github.io/example/')
})
test('file index escapes HTML', () => assert.equal(escapeHtml('<script>"&'), '&lt;script&gt;&quot;&amp;'))
test('yunglab-games is a web application, not a game', () => {
  assert.equal(mapRepository({ name: 'yunglab-games', language: 'TypeScript' }).previewKind, 'web')
})
test('jewelry titles and Purple Moon cover match the catalog', async () => {
  const catalog = JSON.parse(await readFile(join(publicDir, 'data/projects.json'), 'utf8'))
  for (const [id, title] of [['bracelet_moon_set', 'Purple Moon - браслет'], ['ring_jeulia', 'Mystic Violet - кольцо']]) {
    const jewel = catalog.jewels.find(item => item.id === id)
    assert.equal(jewel.title.ru, title)
    const html = await readFile(join(publicDir, jewel.folder), 'utf8')
    assert.ok(html.includes(title))
    if (id === 'bracelet_moon_set') {
      assert.equal(jewel.preview, 'jewelry/bracelet_moon_set/cap_top.png')
      assert.ok(html.includes('<img src="cap_top.png"'))
    }
  }
})
test('all eleven jewelry projects and their files are present', async () => {
  const catalog = JSON.parse(await readFile(join(publicDir, 'data/projects.json'), 'utf8'))
  assert.equal(catalog.jewels.length, 11)
  for (const jewel of catalog.jewels) {
    assert.match(jewel.preview, /\.(png|jpe?g|webp)$/)
    for (const path of [jewel.preview, jewel.folder, ...jewel.files.map(f => f.url)]) assert.ok((await stat(join(publicDir, path))).isFile(), path)
    assert.ok(jewel.files.some(f => /\.3dm($|\.gz\.part)/.test(f.name)))
  }
  for (const repo of catalog.repos) assert.ok(!excluded.has(repo.name.toLowerCase()))
})
test('hand-chain files and report match the current CAD assembly', async () => {
  const catalog = JSON.parse(await readFile(join(publicDir, 'data/projects.json'), 'utf8'))
  const jewel = catalog.jewels.find(item => item.id === 'jewelry_set')
  const folder = join(publicDir, 'jewelry/jewelry_set')
  const expected = ['REPORT.md', 'Rose_HandChain_Set.3dm', 'report_reference.json',
    'render_full_set.png', 'render_05_hand_chain.png', 'render_06_bracelet.png',
    'render_01_ring_rose.png', 'render_02_ring_scroll.png', 'render_03_ring_petal.png']
  assert.deepEqual(jewel.files.map(file => file.name).sort(), [...expected].sort())
  assert.deepEqual((await readdir(folder)).sort(), [...expected, 'index.html'].sort())
  assert.equal(jewel.preview, 'jewelry/jewelry_set/render_full_set.png')
  const report = JSON.parse(await readFile(join(folder, 'report_reference.json'), 'utf8'))
  const markdown = await readFile(join(folder, 'REPORT.md'), 'utf8')
  assert.equal(Object.keys(report.items).length, 5)
  assert.equal(report.geometry.valid_closed_solids, true)
  assert.equal(report.geometry.object_count, Object.values(report.items).reduce((sum, item) => sum + item.object_count, 0))
  assert.ok(markdown.includes(report.reference))
  assert.ok(markdown.includes(`${report.geometry.object_count} корректных замкнутых тел`))
  assert.doesNotMatch(markdown, /стар(?:ая|ой|ую) модел|нов(?:ая|ой|ую) модел|переделк/i)
  for (const item of Object.values(report.items)) {
    assert.ok(markdown.includes(item.bbox_mm.map(value => value.toFixed(2)).join(' × ')))
  }
  for (const name of expected) {
    const source = await readFile(fileURLToPath(new URL(`../assets/jewelry_set/${name}`, import.meta.url)))
    assert.deepEqual(await readFile(join(folder, name)), source, name)
  }
})
test('generated worn mockups are absent from the published catalog and files', async () => {
  const catalog = JSON.parse(await readFile(join(publicDir, 'data/projects.json'), 'utf8'))
  for (const jewel of catalog.jewels) {
    assert.ok(!jewel.files.some(file => /(?:comp_|cap_wrist\.|cap_worn\.)/i.test(file.name)))
    const directory = join(publicDir, 'jewelry', jewel.id)
    assert.ok(!(await readdir(directory)).some(name => /^(?:comp_|cap_wrist\.|cap_worn\.)/i.test(name)))
  }
})
test('Purple Moon downloads match the current reference-based CAD assets', async () => {
  const catalog = JSON.parse(await readFile(join(publicDir, 'data/projects.json'), 'utf8'))
  const jewel = catalog.jewels.find(item => item.id === 'bracelet_moon_set')
  const expected = ['Moon_Bracelet.3dm', 'cap_top.png', 'cap_moon.png', 'cap_side.png', 'REPORT.md', 'report_moon.json']
  assert.deepEqual(jewel.files.map(file => file.name).sort(), [...expected].sort())
  const folder = join(publicDir, 'jewelry/bracelet_moon_set')
  const report = JSON.parse(await readFile(join(folder, 'report_moon.json'), 'utf8'))
  const markdown = await readFile(join(folder, 'REPORT.md'), 'utf8')
  assert.equal(report.valid_closed_breps, report.objects.length)
  assert.ok(markdown.includes(`${report.valid_closed_breps} корректных замкнутых Brep`))
  assert.ok(markdown.includes(report.reference))
  assert.doesNotMatch(markdown, /переделк|история изменений|v1–v5/i)
  for (const name of expected) {
    const source = await readFile(fileURLToPath(new URL(`../assets/bracelet_moon_set/${name}`, import.meta.url)))
    assert.deepEqual(await readFile(join(folder, name)), source)
  }
})
