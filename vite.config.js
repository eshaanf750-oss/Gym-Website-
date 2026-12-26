import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// In development, renders the static pages on request. The build writes them in scripts/prerender.mjs.
const staticPages = {
  name: 'bodynex-static-pages',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = req.url.split('?')[0]
      if (!/^\/(exercises|privacy|contact)(\/|$)/.test(path)) return next()
      try {
        const { pages, fill } = await server.ssrLoadModule('/src/entry-server.jsx')
        const page = pages.find((p) => p.path === (path.endsWith('/') ? path : `${path}/`))
        if (!page) return next()
        const template = await server.transformIndexHtml(req.url, await readFile('page.html', 'utf8'))
        res.setHeader('Content-Type', 'text/html')
        res.end(fill(template, page, ''))
      } catch (e) { next(e) }
    })
  },
}

export default defineConfig(({ isSsrBuild }) => ({
  appType: 'mpa',
  plugins: [react(), tailwindcss(), staticPages],
  build: { copyPublicDir: !isSsrBuild, rollupOptions: { input: { home: 'index.html', plan: 'plan/index.html', account: 'account/index.html', page: 'page.html', how: 'how-it-works/index.html', programs: 'programs/index.html', workouts: 'workouts/index.html', faq: 'faq/index.html' } } },
}))
