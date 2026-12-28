import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { paths, domain } from '../lib/site.js'

const base = process.env.BASE_URL || 'http://127.0.0.1:3000'
const out = base.startsWith('http:') ? '.local/recette' : '.local/vercel'
await mkdir(out, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ locale: 'fr-FR' })
const faults = []
page.on('pageerror', (err) => faults.push(err.message))
page.on('response', (response) => {
  if (/youtube-nocookie.com\/embed|www.google.com\/maps\?q/.test(response.url()))
    console.log(new URL(response.url()).hostname, response.status())
})
const ids = new Map(),
  links = []
try {
  page.setDefaultTimeout(7500)
  for (const width of [1440, 390, 320, 768, 1050]) {
    await page.setViewportSize({ width, height: width === 320 ? 640 : width === 390 ? 844 : 900 })
    for (const [i, path] of paths.entries()) {
      const response = await page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 30000 })
      assert.equal(response.status(), 200, path)
      assert.match(response.headers()['x-robots-tag'] || '', /noindex/)
      await page.evaluate(() => document.fonts.ready)
      const result = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
        links: [...document.querySelectorAll('a')].map((e) => e.getAttribute('href')),
        canonical: document.querySelector('link[rel="canonical"]').href,
        title: document.title,
        description: document.querySelector('meta[name=description]').content,
        schema: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),
      }))
      if (result.width > width) faults.push([path, width, result.width])
      assert.equal(result.canonical, domain + path)
      assert.ok(result.title && result.description && result.schema['@graph'].length)
      assert.equal(await page.locator('header nav a').count(), 7)
      assert.equal(await page.locator('header .phone').getAttribute('href'), 'tel:0565227361')
      if (width === 1440) {
        ids.set(path, result.ids)
        for (const href of result.links)
          if (!/^(https:|tel:)/.test(href)) links.push(new URL(href, base + path))
      }
      if (i === 0) {
        assert.equal(await page.locator('blockquote,.quote').count(), 0)
        assert.doesNotMatch(await page.locator('main').innerText(), /témoignage/i)
        const cta = page.locator('.hero a')
        const box = await cta.boundingBox()
        assert.ok(box.y + box.height < page.viewportSize().height)
        await page.screenshot({ path: out + '/hero-' + width + '.png' })
      }
      if (i === 3) assert.equal(await page.locator('.jumps a').count(), 6)
      if ([5, 6].includes(i)) {
        const map = page.locator('.plan-acces')
        for (const url of [
          await map.getAttribute('src'),
          await page.locator('a[href*="google.com/maps"]').getAttribute('href'),
        ])
          assert.equal(new URL(url).searchParams.get('q'), '73 rue Marcel Bourrières, 46800 Montcuq')
        await map.scrollIntoViewIfNeeded()
      }
      if ([1440, 390].includes(width)) {
        await page.evaluate(async () =>
          Promise.all(
            [...document.images].map((img) => {
              img.loading = 'eager'
              return img.decode()
            }),
          ),
        )
        await page.screenshot({
          path: out + '/' + (path.slice(1) || 'index') + '-' + width + '.png',
          fullPage: true,
        })
      }
      if (width < 1041) {
        const menu = page.locator('.burger')
        await menu.press('Enter')
        await page.locator('nav').waitFor({ state: 'visible' })
        await page.keyboard.press('Escape')
        await page.locator('nav').waitFor({ state: 'hidden' })
      }
      if (i === 4)
        for (const d of await page.locator('details').all()) {
          const open = await d.evaluate((e) => e.open)
          await d.locator('summary').press('Enter')
          assert.notEqual(await d.evaluate((e) => e.open), open)
        }
    }
    console.log(width, 'px OK')
  }
  for (const link of links) {
    assert(ids.has(link.pathname), link.href)
    if (link.hash) assert(ids.get(link.pathname).includes(link.hash.slice(1)), link.href)
  }
  console.log(links.length, 'liens internes vérifiés')
  const sitemap = await (await page.request.get(base + '/sitemap.xml')).text()
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    paths.map((p) => domain + p),
  )
  assert.match(await (await page.request.get(base + '/robots.txt')).text(), /Disallow: \/\s*$/)
  await page.goto(base)
  await page.locator('.hero a').click()
  await page.waitForURL(base + paths[6])
  await page.reload({ waitUntil: 'domcontentloaded' })
  const mdsl = await page.locator('.contact .cta a').getAttribute('href')
  console.log('MDSL', mdsl)
  await page.goBack({ waitUntil: 'domcontentloaded' })
  assert.equal(page.url(), base + '/')
  await page.goto(base + paths[2])
  assert.equal(await page.locator('.embed iframe').count(), 0)
  const video = page.waitForRequest(/youtube-nocookie.com\/embed/)
  await page.locator('.embed button').press('Enter')
  await video
  await page.locator('.embed iframe').waitFor()
  await page.goto(base + '/admin', { waitUntil: 'domcontentloaded' })
  await page.locator('h1').waitFor()
  await page.screenshot({ path: out + '/admin.png' })
  if (await page.getByText('Aperçu', { exact: true }).count()) {
    await page.getByText('Aperçu', { exact: true }).click()
    await page.frameLocator('dialog iframe').locator('h1').waitFor()
    await page.getByText('Fermer', { exact: true }).click()
  }
  const forbidden = await page.request.get(base + '/api/editor', { headers: { 'X-Editor': '1' } })
  assert.equal(forbidden.status(), 403)
  console.log('Erreurs', faults)
  assert.deepEqual(faults, [])
} finally {
  await browser.close()
}
