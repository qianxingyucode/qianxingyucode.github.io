import fs from 'node:fs';
import { build } from 'vite';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const origin = 'https://qianxingyucode.github.io';
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const template = fs.readFileSync('dist/index.html', 'utf8');
// Render the same React tree as the browser, using Vite's production asset URLs.
await build({ build: { ssr: 'src/prerender.jsx', outDir: '.cache/prerender', emptyOutDir: true } });
const entry = path.resolve('.cache/prerender/prerender.js');
for (const language of ['en', 'zh']) {
  const output = execFileSync(process.execPath, ['--input-type=module', '-e',
    `const {render} = await import(${JSON.stringify(entry)}); process.stdout.write(JSON.stringify(render()));`],
    { env: { ...process.env, PRERENDER_LANGUAGE: language }, maxBuffer: 10 * 1024 * 1024 });
  const { body, site, themeStyles } = JSON.parse(output);
  const canonical = origin + (language === 'zh' ? '/zh.html' : '/');
  const metadata = `
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="en" href="${origin}/" />
    <link rel="alternate" hreflang="zh-CN" href="${origin}/zh.html" />
    <link rel="alternate" hreflang="x-default" href="${origin}/" />`;
  const html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${site.language}" style="${escape(themeStyles)}"`)
    .replace(/<title>.*?<\/title>/, `<title>${escape(site.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${escape(site.description)}"`)
    .replace('</head>', `${metadata}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  fs.writeFileSync(language === 'zh' ? 'dist/zh.html' : 'dist/index.html', html);
}
fs.writeFileSync('dist/en.html', fs.readFileSync('dist/index.html'));
fs.writeFileSync('dist/.nojekyll', '');
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['/', '/zh.html'].map(url => `  <url><loc>${origin}${url}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${origin}/" />
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${origin}/zh.html" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}/" />
  </url>`).join('\n')}
  <url><loc>${origin}/blog/why-self-improving-agents-get-worse/</loc></url>
</urlset>\n`);

await import('./verify-prerender.js');
