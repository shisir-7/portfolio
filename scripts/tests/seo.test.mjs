import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const origin = 'https://shisiracharya7.com.np';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
test('sitemap pages have unique titles, descriptions, self canonicals and valid JSON-LD', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(urls).size, urls.length);
  const titles = new Set();
  const descriptions = new Set();
  for (const url of urls) {
    assert.ok(url.startsWith(origin + '/'));
    const route = url.slice(origin.length + 1);
    const file = route.endsWith('.html') ? route : route + 'index.html';
    const html = read(['typing/', 'gpa-calculator/', 'speed-test/'].includes(route) ? 'apps/' + route + 'index.html' : file);
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
    assert.ok(title && description, file);
    assert.ok(!titles.has(title) && !descriptions.has(description), file);
    titles.add(title);
    descriptions.add(description);
    assert.ok(html.includes(`rel="canonical" href="${url}"`), file);
    assert.ok(!/<meta name="robots" content="noindex"/i.test(html), file);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) JSON.parse(match[1]);
  }
  assert.ok(read('robots.txt').includes(origin + '/sitemap.xml'));
});
