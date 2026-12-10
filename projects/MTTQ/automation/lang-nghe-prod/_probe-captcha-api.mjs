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

function readCodeFromSvgDataUrl(src) {
  if (!src?.includes('base64,')) return null;
  const xml = Buffer.from(src.split('base64,')[1] || '', 'base64').toString('utf8');
  const hit = [...xml.matchAll(/>([^<]+)</g)]
    .map((m) => m[1].trim())
    .find((t) => /^[A-Za-z0-9]{4,8}$/.test(t));
  return { code: hit || null, xmlSample: xml.slice(0, 300) };
}

const c = new Client('p');
await retry(() => c.login('admin', process.env.MTTQ_ADMIN_PASS));

const api = await retry(() => c.json('GET', '/api/public/captcha'));
console.log('api status', api.status);
console.log('api keys', api.data && typeof api.data === 'object' ? Object.keys(api.data) : typeof api.data);
console.log('api data sample', JSON.stringify(api.data, null, 2)?.slice(0, 800));

const img = api.data?.image || api.data?.Image || api.data?.dataUrl || api.data?.captchaImage;
const id = api.data?.id || api.data?.Id || api.data?.captchaId;
console.log('id', id);
console.log('read', readCodeFromSvgDataUrl(img) || readCodeFromSvgDataUrl(api.data?.imageBase64 ? `data:image/svg+xml;base64,${api.data.imageBase64}` : null));
