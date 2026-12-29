// Writes the rendered page and structured data into dist/index.html, so search
// engines and link scanners can read the content without running JavaScript.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render, profile, skills } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)

const url = 'https://myportfolio-karout.netlify.app/'
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  url,
  image: `${url}images/profile.webp`,
  email: `mailto:${profile.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Damascus', addressCountry: 'SY' },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: skills.flatMap(g => g.items),
  knowsLanguage: ['ar', 'en'],
}
const jsonLd = JSON.stringify(person).replace(/</g, '\\u003c')

const file = 'dist/index.html'
let page = await readFile(file, 'utf8')
for (const [marker, value] of [
  ['<div id="root"></div>', `<div id="root">${render()}</div>`],
  ['</head>', `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`],
]) {
  if (!page.includes(marker)) throw new Error(`prerender: "${marker}" not found in ${file}`)
  page = page.replace(marker, () => value)
}
await writeFile(file, page)
await rm('dist-ssr', { recursive: true, force: true })
console.log(`prerendered ${file} (${(page.length / 1024).toFixed(1)} kB)`)
