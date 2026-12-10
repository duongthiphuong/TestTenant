import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Agent, setGlobalDispatcher } = require('undici');
setGlobalDispatcher(new Agent({ connect: { timeout: 60_000 }, headersTimeout: 120_000, bodyTimeout: 120_000 }));
process.env.MTTQ_BASE_URL = 'https://langnghedannoi.caobang.gov.vn';
const { Client } = require('../lib/client');

async function retry(fn, n = 8) {
  let last;
  for (let i = 1; i <= n; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      console.warn('retry', i, e.cause?.code || e.message);
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
  throw last;
}
const c = new Client('p');
await retry(() => c.login('admin', process.env.MTTQ_ADMIN_PASS));
const g = await retry(() => c.get('/gui-phan-anh'));
const html = await g.text();
fs.writeFileSync(new URL('./_gui-sample.html', import.meta.url), html);
const idx = html.toLowerCase().indexOf('captcha');
console.log(html.slice(Math.max(0, idx - 300), idx + 1200));
console.log('---');
const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
console.log(
  'captcha-ish imgs',
  imgs.filter((t) => /captcha|cvCaptcha|svg\+xml|base64/i.test(t)).slice(0, 8),
);
console.log('cvCaptcha occurrences', (html.match(/cvCaptcha/g) || []).length);
