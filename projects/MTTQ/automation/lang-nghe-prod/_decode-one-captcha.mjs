import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Agent, setGlobalDispatcher } = require('undici');
setGlobalDispatcher(new Agent({ connect: { timeout: 60_000 }, headersTimeout: 120_000, bodyTimeout: 120_000 }));
process.env.MTTQ_BASE_URL = 'https://langnghedannoi.caobang.gov.vn';
const { Client } = require('../lib/client');

function readCode(dataUrl) {
  const s = String(dataUrl || '');
  const i = s.indexOf('base64,');
  if (i < 0) return null;
  const xml = Buffer.from(s.slice(i + 7), 'base64').toString('utf8');
  const texts = [...xml.matchAll(/<text\b[^>]*>([^<]+)<\/text>/gi)].map((m) => m[1].trim());
  const hit = texts.find((t) => /^[A-Za-z0-9]{4,8}$/.test(t));
  return { texts, hit, xmlLen: xml.length };
}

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
const api = await retry(() => c.json('GET', '/api/public/captcha'));
console.log(JSON.stringify({ captchaId: api.data?.captchaId, ...readCode(api.data?.imageBase64) }, null, 2));
