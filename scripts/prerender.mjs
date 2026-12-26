// Puts rendered content and SEO tags into the built pages, then writes robots.txt and sitemap.xml.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render, faqs, pages, fill, ldScript, siteTags } = await import(pathToFileURL(resolve('.ssr/entry-server.js')))
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = (process.env.SITE_URL || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '')

const graph = [
  { '@type': 'Organization', '@id': `${site}/#org`, name: 'BODYNEX', slogan: 'Transform your body. Elevate your life.', ...(site && { url: `${site}/`, logo: `${site}/icon-512.png` }) },
  { '@type': 'WebSite', name: 'BODYNEX', publisher: { '@id': `${site}/#org` }, ...(site && { url: `${site}/` }) },
]
const home = await readFile('dist/index.html', 'utf8')
const plan = await readFile('dist/plan/index.html', 'utf8')
const template = await readFile('dist/page.html', 'utf8')
if (!home.includes('<!--app-->') || !home.includes('<!--seo-->') || !plan.includes('<!--seo-->') || !['meta', 'nav', 'app'].every((k) => template.includes(`<!--${k}-->`))) throw new Error('Prerender markers are missing')
await writeFile('dist/index.html', home.replace('<!--app-->', () => render()).replace('<!--seo-->', () => `${ldScript(graph)}\n    ${siteTags(site, '/')}`))
const faqSchema = { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
const sections = ['how-it-works', 'programs', 'workouts', 'faq']
for (const key of sections) {
  const file = `dist/${key}/index.html`
  const html = await readFile(file, 'utf8')
  const seo = `${key === 'faq' ? ldScript([faqSchema]) : ''}\n    ${siteTags(site, `/${key}/`)}`
  await writeFile(file, html.replace('<!--app-->', () => render(key)).replace('<!--seo-->', () => seo))
}
await writeFile('dist/plan/index.html', plan.replace('<!--seo-->', () => siteTags(site, '/plan/')))
for (const page of pages) {
  await mkdir(`dist${page.path}`, { recursive: true })
  await writeFile(`dist${page.path}index.html`, fill(template, page, site))
}
await rm('dist/page.html')
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
const urls = ['/', '/plan/', ...sections.map((k) => `/${k}/`), ...pages.map((p) => p.path)]
if (site) await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${site}${u}</loc></url>`).join('')}</urlset>\n`)
else console.warn('SITE_URL is not set: canonical, share image and sitemap were skipped.')
console.log(`Prerendered ${urls.length} pages`)
