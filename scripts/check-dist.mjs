import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const origin = 'https://shisiracharya7.com.np';
function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(file);
    else if (entry.name.endsWith('.html')) yield file;
  }
}
let errors = 0;
let count = 0;
for (const file of htmlFiles(root)) {
  count++;
  const route = '/' + path.relative(root, file).replaceAll('\\', '/');
  const html = fs.readFileSync(file, 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/gi)) {
    const raw = match[1].replaceAll('&amp;', '&');
    if (/^(?:#|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
    const url = new URL(raw, origin + route);
    if (url.origin !== origin) continue;
    let target = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) {
      console.error(route, '->', raw);
      errors++;
    }
  }
}
console.log(`Checked local HTML links and assets on ${count} pages. Missing targets: ${errors}.`);
if (errors) process.exitCode = 1;
