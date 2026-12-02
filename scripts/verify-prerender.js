import assert from 'node:assert/strict';
import fs from 'node:fs';
const origin = 'https://qianxingyucode.github.io';
for (const [file, language, name, url] of [
  ['index.html', 'en', 'Xingyu Qian', '/'],
  ['zh.html', 'zh-CN', '钱兴宇', '/zh.html'],
]) {
  const html = fs.readFileSync(`dist/${file}`, 'utf8');
  assert.ok(html.includes(`<html lang="${language}" style="`));
  const body = html.slice(html.indexOf('<body>'));
  assert.ok(body.includes(name), `${file}: name must be in static body`);
  for (const section of ['about', 'news', 'publications', 'experience', 'education', 'awards']) {
    assert.ok(body.includes(`id="${section}"`), `${file}: missing section ${section}`);
  }
  assert.ok(body.includes('ReasonMed'));
  assert.ok(html.includes(`<link rel="canonical" href="${origin}${url}"`));
  for (const [lang, target] of [['en', '/'], ['zh-CN', '/zh.html'], ['x-default', '/']]) {
    assert.ok(html.includes(`hreflang="${lang}" href="${origin}${target}"`));
  }
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"#?]+)"/g)) {
    assert.ok(fs.existsSync(`dist${match[1]}`), `missing asset: ${match[1]}`);
  }
  assert.ok(body.includes(`href="${language === 'en' ? '/zh.html' : '/'}"`));
  assert.ok(!/noindex/i.test(html));
  console.log(`${file}: static content, languages, canonical, navigation, and assets verified`);
}
assert.equal(fs.readFileSync('dist/en.html', 'utf8'), fs.readFileSync('dist/index.html', 'utf8'));
assert.ok(fs.readFileSync('dist/robots.txt', 'utf8').includes(`Sitemap: ${origin}/sitemap.xml`));
const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length, 3);
for (const url of ['/', '/zh.html']) assert.ok(sitemap.includes(`<loc>${origin}${url}</loc>`));
console.log('Compatibility page, robots.txt, and canonical sitemap verified');

assert.ok(sitemap.includes('<loc>'+origin+'/blog/why-self-improving-agents-get-worse/</loc>'));
assert.ok(fs.existsSync('dist/blog/why-self-improving-agents-get-worse/index.html'));
