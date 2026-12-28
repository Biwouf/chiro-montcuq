import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
const directory = '.local/reference'
await mkdir(directory, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
const original = (file) =>
  execFileSync('git', ['show', 'prototype:public/' + file], { encoding: 'utf8' })
const urls = [...original('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]))
for (const url of urls) {
  const slug = url.pathname.slice(1) || 'index'
  try {
    const current = execFileSync('curl', ['-fsSL', '--max-time', '14', url.href], { encoding: 'utf8' })
    const report = await page.evaluate(
      ({ slug, current, old }) => {
        const parser = new DOMParser()
        const live = parser.parseFromString(current, 'text/html')
        const prototype = parser.parseFromString(old, 'text/html')
        const normalize = (value) => value.toLowerCase().replace(/[^a-zà-ÿ0-9]/g, '')
        const body = normalize(live.body.textContent)
        const differences = [...prototype.querySelectorAll('main p, main li, main h2, main h3')]
          .map((el) => el.textContent)
          .filter((s) => !body.includes(normalize(s)))
        const description = (doc) => doc.querySelector('meta[name=description]')?.content
        return {
          slug,
          title: live.title === prototype.title,
          description: description(live) === description(prototype),
          canonical: live.querySelector('[rel=canonical]')?.href,
          jsonld: live.querySelectorAll('[type="application/ld+json"]').length,
          differences,
        }
      },
      { slug, current, old: original(slug + '.html') },
    )
    console.log({ ...report, differences: differences.length })
    await writeFile(directory + '/' + slug + '.json', JSON.stringify(report, null, 2))
  } catch {
    console.log(slug, 'source inaccessible')
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.goto('http://127.0.0.1:8080' + url.pathname, { waitUntil: 'domcontentloaded' })
    await page.evaluate(async () => {
      for (const el of document.querySelectorAll('[loading]')) el.loading = 'eager'
      await document.fonts.ready
    })
    await page.waitForTimeout(600)
    await page.screenshot({
      path: directory + '/' + slug + '-' + width + '.png',
      fullPage: true,
      timeout: 15000,
    })
  }
}
await browser.close()
