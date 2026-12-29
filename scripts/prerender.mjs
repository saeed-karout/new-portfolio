// Writes the rendered page and structured data into dist/index.html, so search
// engines and answer engines can read the content without running JavaScript.
// Also writes dist/llms.txt (a plain-text profile) and dist/sitemap.xml.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render, profile, intro, about, services, experience, skills, teaching, education, certifications, languages, faq, featuredProjects, projects } =
  await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)

const url = 'https://myportfolio-karout.netlify.app/'
const today = new Date().toISOString().slice(0, 10)
const id = { '@id': `${url}#person` }
const sham = featuredProjects.find(p => p.title === 'Sham Stores')

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${url}#website`, url, name: profile.name, inLanguage: ['en', 'ar'], publisher: id },
    { '@type': 'ProfilePage', '@id': `${url}#page`, url, name: `${profile.name}, ${profile.role}`, dateModified: today, mainEntity: id },
    {
      '@type': 'Person',
      ...id,
      name: profile.name,
      alternateName: profile.otherNames,
      jobTitle: profile.role,
      description: intro,
      url,
      image: `${url}images/profile.webp`,
      email: `mailto:${profile.email}`,
      address: { '@type': 'PostalAddress', addressLocality: 'Damascus', addressCountry: 'SY' },
      sameAs: [profile.github, profile.linkedin],
      worksFor: { '@type': 'Organization', name: sham.title, url: sham.site },
      alumniOf: { '@type': 'CollegeOrUniversity', name: education[0].school },
      knowsAbout: [...new Set(skills.flatMap(g => g.items))],
      knowsLanguage: ['ar', 'en'],
    },
    {
      '@type': 'SoftwareApplication',
      name: sham.title,
      alternateName: 'شام ستورز',
      url: sham.site,
      description: sham.description,
      image: `${url}${sham.image.slice(1)}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      creator: id,
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
}

const file = 'dist/index.html'
let page = await readFile(file, 'utf8')
for (const [marker, value] of [
  ['<div id="root"></div>', `<div id="root">${render()}</div>`],
  ['</head>', `  <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>\n  </head>`],
]) {
  if (!page.includes(marker)) throw new Error(`prerender: "${marker}" not found in ${file}`)
  page = page.replace(marker, () => value)
}
await writeFile(file, page)

const bullets = items => items.map(i => `- ${i}`).join('\n')
await writeFile('dist/llms.txt', `# ${profile.name}

> ${profile.role} in Damascus, Syria, working remotely. ${profile.status}. Founder of Sham Stores.

Also known as: ${profile.otherNames.join(', ')}

${intro}

${about.join('\n\n')}

## Contact

- Email: ${profile.email}
- WhatsApp: ${profile.phone}
- [LinkedIn](${profile.linkedin})
- [GitHub](${profile.github})
- [CV (PDF)](${url}${profile.cvUrl.slice(1)})
- [Arabic page](${url}ar/)

## Services

${bullets(services.map(s => `${s.title}: ${s.text}`))}

## Skills

${bullets(skills.map(g => `${g.group}: ${g.items.join(', ')}`))}

## Experience

${experience.map(j => `### ${j.role}, ${j.company} (${j.date})\n\n${bullets(j.points)}`).join('\n\n')}

## Main projects

${featuredProjects.map(p => `### ${p.title}: ${p.tagline}\n\n${p.description}\n\n${bullets([...p.points, ...(p.details || []).flatMap(d => d.items)])}\n\nStack: ${p.stack.join(', ')}\n${p.site || p.access}`).join('\n\n')}

## Other projects

${bullets(projects.map(p => `${p.title}: ${p.description}${p.site ? ` ${p.site}` : ''}`))}

## Teaching, education and languages

${teaching.text}

${bullets([...education.map(e => `${e.degree}, ${e.school} (${e.date})`), ...certifications, ...languages.map(l => `${l.name}: ${l.level}`)])}

## Questions

${faq.map(f => `**${f.q}** ${f.a}`).join('\n\n')}
`)

await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[url, `${url}ar/`].map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`)
await rm('dist-ssr', { recursive: true, force: true })
console.log(`prerendered ${file} (${(page.length / 1024).toFixed(1)} kB), llms.txt, sitemap.xml`)
