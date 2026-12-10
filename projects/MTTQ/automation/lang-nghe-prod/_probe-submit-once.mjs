import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Agent, setGlobalDispatcher } = require('undici');
setGlobalDispatcher(new Agent({ connect: { timeout: 60_000 }, headersTimeout: 120_000, bodyTimeout: 120_000 }));
process.env.MTTQ_BASE_URL = 'https://langnghedannoi.caobang.gov.vn';
const { Client } = require('../lib/client');
const MARK = 'QA-AUTOTEST-PROD-CCU-';

function readCode(dataUrl) {
  const s = String(dataUrl || '');
  const i = s.indexOf('base64,');
  if (i < 0) return null;
  const xml = Buffer.from(s.slice(i + 7), 'base64').toString('utf8');
  return [...xml.matchAll(/<text\b[^>]*>([^<]+)<\/text>/gi)]
    .map((m) => m[1].trim())
    .find((t) => /^[A-Za-z0-9]{4,8}$/.test(t)) || null;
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

async function getToken(c) {
  const cap = await c.json('GET', '/api/public/captcha');
  const code = readCode(cap.data?.imageBase64);
  const v = await c.json('POST', '/api/public/captcha/verify', {
    captchaId: cap.data.captchaId,
    answer: code,
  });
  if (v.status >= 300) throw new Error(`verify ${v.status} ${v.text}`);
  return v.data.captchaToken;
}

const c = new Client('p');
await retry(() => c.login('admin', process.env.MTTQ_ADMIN_PASS));
const opts = await retry(() => c.json('GET', '/api/public/petitions/form-options'));
const aud = opts.data.citizenAudiences[0].value;
const t = Date.now();
const token = await getToken(c);

const bodies = [
  {
    name: 'Pascal',
    body: {
      SenderFullName: `${MARK} Cong Dan`,
      SenderPhone: '0901234567',
      SenderEmail: `qa-ccu-gui-${t}@example.com`,
      SenderAddress: `${MARK} dia chi`,
      Content: `${MARK} noi dung ${t}`,
      Proposal: `${MARK} de xuat ${t}`,
      CategoryId: opts.data.defaultCategoryId,
      AreaWardId: opts.data.defaultWardId,
      CitizenAudienceIds: [aud],
      HandlingLevel: 'TINH',
      CaptchaToken: token,
      IsAnonymous: false,
    },
  },
  {
    name: 'camel+FullName',
    body: {
      fullName: `${MARK} Cong Dan`,
      senderFullName: `${MARK} Cong Dan`,
      phone: '0901234567',
      senderPhone: '0901234567',
      email: `qa-ccu-gui-${t}b@example.com`,
      address: `${MARK} dia chi`,
      content: `${MARK} noi dung ${t}`,
      proposal: `${MARK} de xuat ${t}`,
      categoryId: opts.data.defaultCategoryId,
      areaWardId: opts.data.defaultWardId,
      citizenAudienceIds: [aud],
      handlingLevel: 'TINH',
      captchaToken: token,
      isAnonymous: false,
    },
  },
];

for (const { name, body } of bodies) {
  // fresh token each try
  body.CaptchaToken = body.CaptchaToken || (await getToken(c));
  body.captchaToken = body.captchaToken || body.CaptchaToken;
  const res = await c.json('POST', '/api/public/petitions', body);
  console.log(name, res.status, (res.text || '').slice(0, 400));
  if (res.status < 300) {
    console.log('OK data', JSON.stringify(res.data).slice(0, 500));
    break;
  }
}
