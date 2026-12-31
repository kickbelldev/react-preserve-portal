import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { splitLocale } from './locales'

// English lived under /en/ until it became the default language. The published
// npm README and existing bookmarks still use those addresses, and GitHub Pages
// has no server redirects, so each old address gets a small forwarding page.
export function writeLegacyEnglishPages(
  pages: string[],
  outDir: string,
  origin: string,
  base: string,
) {
  for (const page of pages) {
    if (splitLocale(page)[0] !== 'root' || page === '404.md') continue
    const file = page.replace(/\.md$/, '.html')
    const target = base + file.replace(/(^|\/)index\.html$/, '$1')
    const destination = join(outDir, 'en', file)
    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(
      destination,
      `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Page moved | React Preserve Portal</title>
    <link rel="canonical" href="${origin}${target}">
    <script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script>
    <noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>
  </head>
  <body><a href="${target}">This page has moved.</a></body>
</html>
`,
    )
  }
}
