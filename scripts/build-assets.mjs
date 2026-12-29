// Generates public/Mohamad-Saeed-Karout-CV.pdf and public/og.jpg from src/data.
// Run with `npm run cv` after editing profile.js or projects.js.
// Needs Chrome or Edge installed (or set CHROME_PATH), plus npm dependencies.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { profile, intro, experience, skills, teaching, education, certifications, languages } from '../src/data/profile.js'
import { featuredProjects } from '../src/data/projects.js'

const site = 'myportfolio-karout.netlify.app'
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(p => p && existsSync(p))
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.')

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const bare = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const link = (href, text) => `<a href="${href}">${esc(text)}</a>`
const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`
const entry = (title, sub, date, body = '') =>
  `<article><div class="row"><h3>${esc(title)}${sub ? ` <span>· ${sub}</span>` : ''}</h3><time>${esc(date)}</time></div>${body}</article>`

const cv = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(profile.name)} - CV</title><style>
@page { size: A4; margin: 13mm 15mm }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font: 9.6pt/1.42 "Segoe UI", Arial, sans-serif; color: #1b1f27 }
a { color: inherit; text-decoration: none }
h1 { font-size: 21pt; line-height: 1.15; letter-spacing: -.02em }
.role { font-size: 11.5pt; font-weight: 600; color: #0f766e; margin: 1pt 0 4pt }
.contact { color: #3d4350; font-size: 9pt }
h2 { font-size: 10.5pt; color: #0f766e; border-bottom: .75pt solid #cfd6d5; margin: 11pt 0 5pt; padding-bottom: 2pt; break-after: avoid }
article { margin-bottom: 7pt; break-inside: avoid }
.row { display: flex; justify-content: space-between; gap: 12pt; align-items: baseline }
h3 { font-size: 10pt } h3 span { font-weight: 400; color: #3d4350 }
time { white-space: nowrap; font-size: 9pt; color: #4b5261 }
ul { padding-left: 12pt; margin-top: 2pt } li { margin-bottom: 1.2pt }
.line { margin-bottom: 2pt }
</style></head><body>
<h1>${esc(profile.name)}</h1>
<p class="role">${esc(profile.role)}</p>
<p class="contact">${esc(profile.location)} | ${link(`mailto:${profile.email}`, profile.email)} | ${link(profile.whatsapp, profile.phone)}<br>
${link(`https://${site}`, site)} | ${link(profile.github, bare(profile.github))} | ${link(profile.linkedin, bare(profile.linkedin))}</p>
<h2>Summary</h2><p>${esc(intro)}</p>
<h2>Skills</h2>${skills.map(g => `<p class="line"><b>${esc(g.group)}:</b> ${esc(g.items.join(', '))}</p>`).join('')}
<h2>Experience</h2>${experience.map(j => entry(j.role, `${j.link ? link(j.link, j.company) : esc(j.company)}, ${esc(j.location)}`, j.date, list(j.points))).join('')}
<h2>Selected projects</h2>${featuredProjects.map(p => entry(p.title, p.site ? link(p.site, bare(p.site)) : 'private client platform', '', `<p>${esc(p.description)}</p><p><b>Stack:</b> ${esc(p.stack.join(', '))}</p>`)).join('')}
<h2>Teaching</h2>${entry(teaching.title, '', teaching.date, `<p>${esc(teaching.text)} ${esc(teaching.highlights.map(h => `${h.value} ${h.label.toLowerCase()}`).join(', '))}.</p>`)}
<h2>Education and certifications</h2>${education.map(e => entry(e.degree, esc(e.school), e.date)).join('')}${list(certifications)}
<h2>Languages</h2><p>${esc(languages.map(l => `${l.name} (${l.level.toLowerCase()})`).join(', '))}</p>
</body></html>`

const photo = `data:image/webp;base64,${readFileSync(`public${profile.photo}`).toString('base64')}`
const og = `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0 }
body { width: 1200px; height: 630px; padding: 0 84px; display: flex; align-items: center; gap: 68px; background: #f8f7f4; color: #15181e; font-family: "Segoe UI", Arial, sans-serif }
img { width: 330px; height: 330px; border-radius: 40px; object-fit: cover; flex-shrink: 0 }
h1 { font-size: 66px; line-height: 1.08; letter-spacing: -.03em }
.r { font-size: 38px; font-weight: 600; color: #0f766e; margin-top: 18px }
.s { font-size: 29px; color: #3d4350; margin-top: 22px; line-height: 1.4 }
</style></head><body><img src="${photo}"><div><h1>${esc(profile.name)}</h1><p class="r">${esc(profile.role)}</p>
<p class="s">Node.js, React and Vue.js<br>Founder of Sham Stores</p></div></body></html>`

const tmp = mkdtempSync(join(tmpdir(), 'portfolio-'))
const run = (html, args) => {
  const file = join(tmp, 'page.html')
  writeFileSync(file, html)
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'profile')}`, ...args, pathToFileURL(file).href], { stdio: 'ignore', timeout: 45000 })
}
try {
  run(cv, ['--no-pdf-header-footer', `--print-to-pdf=${resolve(`public${profile.cvUrl}`)}`])
  const png = join(tmp, 'og.png')
  run(og, ['--window-size=1200,630', `--screenshot=${png}`])
  const { default: sharp } = await import('sharp')
  await sharp(png).jpeg({ quality: 88 }).toFile('public/og.jpg')
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
console.log(`Wrote public${profile.cvUrl} and public/og.jpg`)
