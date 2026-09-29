/**
 * Đọc trang Hướng dẫn sử dụng trên cổng công khai + menu admin (nếu có).
 * Chỉ GET, không mutate.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const OUT = path.join(REPO, 'projects/MTTQ/results/huong-dan-su-dung');
fs.mkdirSync(OUT, { recursive: true });

const home = await fetch(BASE + '/', { redirect: 'follow' });
const html = await home.text();
fs.writeFileSync(path.join(OUT, 'home.html'), html);
const hrefs = [...html.matchAll(/href="([^"]+)"[^>]*>([^<]{0,80})/gi)]
  .map((m) => ({ href: m[1], text: m[2].replace(/\s+/g, ' ').trim() }))
  .filter((x) => /hướng dẫn|huong-dan|guide/i.test(x.href + x.text));
console.log('BASE', BASE, 'status', home.status);
console.log('links', JSON.stringify(hrefs, null, 2));

async function savePage(url, name) {
  const r = await fetch(url, { redirect: 'follow' });
  const t = await r.text();
  fs.writeFileSync(path.join(OUT, name + '.html'), t);
  const text = t
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#\d+;/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
  fs.writeFileSync(path.join(OUT, name + '.txt'), text);
  console.log(name, r.status, r.url, 'chars', text.length);
  return { status: r.status, url: r.url, text };
}

const candidates = [
  '/huong-dan-su-dung',
  '/huong-dan',
  '/guide',
  '/Help',
  '/help',
  ...hrefs.map((h) => (h.href.startsWith('http') ? h.href : BASE + (h.href.startsWith('/') ? h.href : '/' + h.href))),
];
const seen = new Set();
for (const c of candidates) {
  const url = c.startsWith('http') ? c : BASE + c;
  if (seen.has(url)) continue;
  seen.add(url);
  try {
    await savePage(url, 'try-' + seen.size);
  } catch (e) {
    console.log('fail', url, e.message);
  }
}

// Admin menu — login read-only, open Hướng dẫn
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const admin = new Client('hd');
const login = await admin.login('admin', ADMIN_PASS);
console.log('admin login', login.ok);
if (login.ok) {
  const page = await admin.get('/admin');
  const body = await page.text();
  const links = [...body.matchAll(/href="([^"]+)"[^>]*>[\s\S]{0,80}?Hướng dẫn sử dụng/gi)].map((m) => m[1]);
  console.log('admin guide hrefs', [...new Set(links)]);
  fs.writeFileSync(path.join(OUT, 'admin-home.html'), body);
  for (const href of [...new Set(links)].slice(0, 4)) {
    const r = await admin.get(href);
    const t = await r.text();
    const text = t
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, '\n')
      .replace(/\n{2,}/g, '\n');
    const slug = href.replace(/[^\w]+/g, '_').slice(0, 40);
    fs.writeFileSync(path.join(OUT, `admin-${slug}.txt`), text.slice(0, 30000));
    console.log('admin guide', r.status, r.finalUrl, 'len', text.length);
  }
}
