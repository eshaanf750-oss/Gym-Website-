import { StrictMode } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import App from './App.jsx'
import { Nav } from './components/Navbar.jsx'
import { Footer } from './components/Sections.jsx'
import { pages } from './pages.jsx'

export { faqs } from './content.js'
export { pages }
export const render = (page) => renderToString(<StrictMode><App page={page} /></StrictMode>)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
export const ldScript = (graph) => (graph.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>` : '')
export const siteTags = (site, path) => (site ? [
  `<link rel="canonical" href="${site}${path}" />`, `<meta property="og:url" content="${site}${path}" />`,
  `<meta property="og:image" content="${site}/og.jpg" />`, '<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />',
].join('\n    ') : '')

// Fills page.html for one static page. The dev server and the build both use this.
export function fill(template, page, site) {
  const meta = [
    `<title>${esc(page.title)}</title>`, `<meta name="description" content="${esc(page.description)}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />', '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${esc(page.title)}" />`, `<meta property="og:description" content="${esc(page.description)}" />`,
    siteTags(site, page.path), ldScript(page.data(site)),
  ].filter(Boolean).join('\n    ')
  return template.replace('<!--meta-->', () => meta).replace('<!--nav-->', () => renderToString(<Nav />)).replace('<!--app-->', () => renderToStaticMarkup(<><main id="main">{page.node}</main><Footer /></>))
}
