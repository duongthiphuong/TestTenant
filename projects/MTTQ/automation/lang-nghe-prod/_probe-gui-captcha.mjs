import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Agent, setGlobalDispatcher } = require('undici');
setGlobalDispatcher(new Agent({ connect: { timeout: 60_000 }, headersTimeout: 120_000, bodyTimeout: 120_000 }));

process.env.MTTQ_BASE_URL = 'https://langnghedannoi.caobang.gov.vn';
const { Client } = require('../lib/client');
const PASS = process.env.MTTQ_ADMIN_PASS;
if (!PASS) throw new Error('thiếu MTTQ_ADMIN_PASS');

function readCaptchaFromHtml(html) {
  const m = html.match(/id=["']cvCaptchaImg["'][^>]*src=["']([^"']+)["']/i)
    || html.match(/src=["'](data:image\/svg\+xml;base64,[^"']+)["'][^>]*id=["']cvCaptchaImg["']/i);
  if (!m) return null;
  const src = m[1];
  if (!src.includes('base64,')) return { srcKind: src.slice(0, 40), code: null };
  const xml = Buffer.from(src.split('base64,')[1] || '', 'base64').toString('utf8');
  const hit = [...xml.matchAll(/>([^<]+)</g)]
    .map((x) => x[1].trim())
    .find((t) => /^[A-Za-z0-9]{4,8}$/.test(t));
  return { code: hit || null, xmlLen: xml.length };
}

async function retry(fn, n = 6) {
  let last;
  for (let i = 1; i <= n; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      console.warn('retry', i, e.cause?.code || e.message);
      await new Promise((r) => setTimeout(r, 4000 * i));
    }
  }
  throw last;
}

const c = new Client('probe');
const L = await retry(() => c.login('admin', PASS));
console.log('admin login', L.ok, L.reason || '');
const g = await retry(() => c.get('/gui-phan-anh'));
const html = await g.text();
console.log('gui', { status: g.status, url: g.finalUrl, len: html.length });
console.log('flags', {
  captchaImg: /cvCaptchaImg/.test(html),
  captchaInput: /id=["']cvCaptcha["']/.test(html),
  cvContent: /id=["']cvContent["']/.test(html),
  needLogin: /Account\/Login/i.test(g.finalUrl || ''),
});
console.log('captchaRead', readCaptchaFromHtml(html));

const a = await retry(() => fetch('https://langnghedannoi.caobang.gov.vn/gui-phan-anh', { redirect: 'follow' }));
const ahtml = await a.text();
console.log('anon', { status: a.status, url: a.url, len: ahtml.length, login: /Account\/Login/i.test(a.url + ahtml) });
console.log('anonCaptcha', readCaptchaFromHtml(ahtml));
