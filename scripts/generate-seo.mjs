import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://shisiracharya7.com.np';
globalThis.window = {};
await import('../js/projects-data.js');
const projects = window.PORTFOLIO_PROJECTS;
const appRoutes = {
  'typing-speed-test': '/typing/',
  'neb-gpa-calculator': '/gpa-calculator/',
  'speed-pulse-test': '/speed-test/'
};
const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const json = obj => JSON.stringify(obj).replace(/</g, '\\u003c');
function page(p) {
  const url = `${origin}/projects/${p.id}/`;
  const title = `${p.title} | Shisir Acharya Portfolio`;
  const description = `${p.searchDescription} Explore Shisir Acharya’s project, design approach and live tool.`;
  const cs = p.caseStudy;
  const list = items => items.map(item => `<li>${escape(item)}</li>`).join('');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': url + '#project',
    name: p.title,
    description: p.summary,
    url,
    image: `${origin}/${p.image}`,
    author: { '@id': origin + '/#person' },
    about: { '@type': 'SoftwareApplication', name: p.title, url: origin + appRoutes[p.id], operatingSystem: 'Any' }
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Portfolio', item: origin + '/' },
      { '@type': 'ListItem', position: 2, name: p.title, item: url }
    ]
  };
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin}/assets/images/og-cover.png">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="../../assets/favicon.svg?v=4" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">
  <link rel="stylesheet" href="../../styles/project-page.css">
  <link rel="stylesheet" href="../../styles/scroll-reveal.css">
  <script defer src="../../js/scroll-reveal.js"></script>
  <script type="application/ld+json">${json(schema)}</script>
  <script type="application/ld+json">${json(breadcrumbs)}</script>
</head>
<body class="case-study-page">
  <header><nav aria-label="Portfolio"><a href="../../">Shisir Acharya</a><a href="../../#work">All projects</a></nav></header>
  <main>
    <div class="case-intro">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../../#work">Portfolio projects</a> <span aria-hidden="true">/</span> <span aria-current="page">${escape(p.title)}</span></nav>
    <p class="eyebrow">PROJECT ${escape(p.number)} · ${escape(p.discipline)}</p>
    <h1>${escape(p.title)}</h1>
    <p class="lead">${escape(p.headline)}</p>
    </div>
    <img class="case-hero" src="../../${escape(p.image)}" width="1200" height="750" alt="${escape(p.imageAlt)}">
    <p class="case-summary">${escape(p.summary)}</p>
    <p class="case-action"><a class="action" href="${appRoutes[p.id]}">Open ${escape(p.title)}</a></p>
    <section><h2>Challenge</h2><p>${escape(cs.challenge)}</p><h3>Audience</h3><p>${escape(cs.targetAudience)}</p></section>
    <section><h2>Approach</h2><p>${escape(cs.approach)}</p><h3>Interface decisions</h3><ul>${list(cs.interfaceDecisions)}</ul></section>
    <section><h2>Deliverables</h2><ul>${list(cs.deliverables)}</ul><h3>Tools</h3><p>${escape(cs.tools.join(' · '))}</p></section>
    <footer><p>Project by <a href="../../#about">Shisir Acharya</a>.</p><nav aria-label="More projects">${projects.filter(other => other.id !== p.id).map(other => `<a href="../${other.id}/">${escape(other.title)}</a>`).join(' · ')}</nav></footer>
  </main>
</body>
</html>
`;
}
const files = new Map(projects.map(p => [`projects/${p.id}/index.html`, page(p)]));
const urls = ['/', ...Object.values(appRoutes), ...projects.map(p => `/projects/${p.id}/`), ...['privacy', 'terms', 'refunds', 'cookies'].map(p => `/legal/${p}.html`)];
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${origin}${url}</loc></url>`).join('\n')}
</urlset>
`);
const check = process.argv.includes('--check');
for (const [relative, content] of files) {
  const filename = path.join(root, relative);
  if (check) {
    if (!fs.existsSync(filename) || fs.readFileSync(filename, 'utf8').replace(/\r\n/g, '\n') !== content) {
      console.error('Generated SEO file is out of date:', relative);
      process.exitCode = 1;
    }
  } else {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, content);
  }
}
