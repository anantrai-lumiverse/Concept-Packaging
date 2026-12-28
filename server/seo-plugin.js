// After the build: write one HTML file per page with its own head tags and readable text,
// plus sitemap.xml, robots.txt and llms.txt. Crawlers that do not run JavaScript read these.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { PAGES, jsonLd, robotsMeta, url } from '../src/data/seo.js';
import { SITE_CONFIG } from '../src/data/siteConfig.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bingbot'];

function body(p) {
  const sections = p.sections.map(([h, text]) => `<h2>${esc(h)}</h2><p>${esc(text)}</p>`).join('');
  const links = p.links.length ? `<ul>${p.links.map((l) => `<li><a href="${l.href}">${esc(l.text)}</a></li>`).join('')}</ul>` : '';
  const nav = PAGES.filter((n) => n.path.split('/').length <= 3).map((n) => `<a href="${n.path}">${esc(n.name)}</a>`).join(' · ');
  return `<div class="cp-seo-static"><main><h1>${esc(p.heading || p.name)}</h1><p>${esc(p.description)}</p>${sections}${links}</main><nav>${nav}</nav></div>`;
}

function render(template, p) {
  const attr = (html, pattern, value) => html.replace(pattern, (_, a, b) => `${a}${esc(value)}${b}`);
  let html = template.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(p.title)}</title>`);
  html = attr(html, /(<meta name="description" content=")[^"]*(")/, p.description);
  html = attr(html, /(<meta name="robots" content=")[^"]*(")/, robotsMeta(p));
  html = attr(html, /(<link rel="canonical" href=")[^"]*(")/, url(p.path));
  html = attr(html, /(<meta property="og:title" content=")[^"]*(")/, p.title);
  html = attr(html, /(<meta property="og:description" content=")[^"]*(")/, p.description);
  html = attr(html, /(<meta property="og:url" content=")[^"]*(")/, url(p.path));
  const data = jsonLd(p);
  if (data) html = html.replace('</head>', () => `<script type="application/ld+json" id="cp-page-ld">${data}</script>\n</head>`);
  return html.replace('<div id="root"></div>', () => `<div id="root">${body(p)}</div>`);
}

function robots(){
  if (!SITE_CONFIG.allowSearchIndexing) {
    return '# Staging: all crawlers are blocked. Set allowSearchIndexing to true at go-live.\nUser-agent: *\nDisallow: /\n';
  }
  const groups = ['*', ...AI_BOTS].map((bot) => `User-agent: ${bot}\nAllow: /\nDisallow: /api/\n`).join('\n');
  return `${groups}\nSitemap: ${url('/sitemap.xml')}\n`;
}

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `  <url><loc>${url(p.path)}</loc></url>`).join('\n')}\n</urlset>\n`;

function llms() {
  const list = (prefix) => PAGES.filter((p) => p.path.startsWith(prefix) && p.path !== prefix)
    .map((p) => `- [${p.name}](${url(p.path)}): ${p.description}`).join('\n');
  const { contact, siteName } = SITE_CONFIG;
  return `# ${siteName}\n\n> Packaging machines and complete end-of-line packaging lines, engineered and serviced from Sion, Mumbai, India.\n\nAddress: ${contact.addressLine}\nPhone: ${contact.phones.map((p) => p.display).join(', ')}\nEmail: ${contact.email}\n\n## Products\n${list('/products/')}\n\n## Industries\n${list('/industries/')}\n\n## Services\n${list('/services/')}\n\n## Company\n- [About](${url('/company/')})\n- [Customers](${url('/customers/')})\n- [Videos](${url('/videos/')})\n- [Request a quote](${url('/request-a-quote/')})\n`;
}

export function seoPlugin() {
  let outDir;
  return {
    name: 'cp-seo',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const template = await fs.readFile(path.join(outDir, 'index.html'), 'utf8');
      for (const p of PAGES) {
        const dir = path.join(outDir, p.path);
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, 'index.html'), render(template, p));
      }
      await fs.writeFile(path.join(outDir, 'sitemap.xml'), sitemap());
      await fs.writeFile(path.join(outDir, 'robots.txt'), robots());
      await fs.writeFile(path.join(outDir, 'llms.txt'), llms());
    },
  };
}
