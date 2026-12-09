import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { loadConfig, loadAlias } = require('./lib/config.js');

const cfg = loadConfig();
const cred = loadAlias(cfg, 'host_admin_qc');
const out = path.resolve('../../results/probe-product-20261208');
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ignoreHTTPSErrors: true });
const page = await context.newPage();

await page.goto(cfg.baseUrl + '/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.locator('input[type=password]').first().fill(cred.pass);
await page.locator('input[type=text], input:not([type=password])').first().fill(cred.user);
await page.getByRole('button', { name: /log in|đăng nhập|login/i }).first().click();
await page.waitForLoadState('domcontentloaded');
await page.waitForTimeout(800);

await page.goto(cfg.baseUrl + '/tiep-nhan-cong-duc', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);

async function dumpMeta(name) {
  const meta = await page.evaluate(() => {
    const antiforgery = document.querySelector('meta[name="donation-antiforgery"]');
    const cfgEl = document.getElementById('reception-config');
    let CFG = {};
    try {
      CFG = JSON.parse(cfgEl ? cfgEl.textContent || '{}' : '{}');
    } catch {}
    return {
      url: location.href,
      header: antiforgery ? antiforgery.getAttribute('data-header') : null,
      hasToken: !!(antiforgery && antiforgery.getAttribute('content')),
      tokenLen: antiforgery && antiforgery.getAttribute('content')
        ? antiforgery.getAttribute('content').length
        : 0,
      CFG,
      htmlHasConfig: !!cfgEl,
    };
  });
  fs.writeFileSync(path.join(out, name), JSON.stringify(meta, null, 2));
  return meta;
}

const before = await dumpMeta('reception-config.json');
console.log('before', JSON.stringify({ url: before.url, hasToken: before.hasToken, points: before.CFG?.points, banks: before.CFG?.banks, urls: before.CFG?.urls }, null, 2));

const card = page.locator('text=Bàn tiếp nhận chính').first();
if (await card.count()) {
  await card.click();
  await page.waitForTimeout(400);
}
const start = page.getByRole('button', { name: /Bắt đầu tiếp nhận/i }).first();
if (await start.count()) {
  await start.click();
  await page.waitForTimeout(2500);
}
await page.screenshot({ path: path.join(out, 'after-start.png'), fullPage: true });
const text = await page.evaluate(() => document.body.innerText.slice(0, 4000));
fs.writeFileSync(path.join(out, 'after-start.txt'), text);
console.log('UI after start:\n', text.slice(0, 2000));

const after = await dumpMeta('reception-config-after.json');
console.log('after CFG summary', JSON.stringify({
  url: after.url,
  hasToken: after.hasToken,
  points: after.CFG?.points,
  banks: after.CFG?.banks,
  urls: after.CFG?.urls,
  purposes: after.CFG?.purposes,
}, null, 2));

// POST confirm-transfer with live IDs from CFG
const pointId = after.CFG?.points?.[0]?.id || before.CFG?.points?.[0]?.id || cfg.receptionPointId;
const bankAccountId = after.CFG?.banks?.[0]?.id || before.CFG?.banks?.[0]?.id || cfg.bankAccountId;
const purpose = after.CFG?.purposes?.[0]?.value || before.CFG?.purposes?.[0]?.value || cfg.receptionPurpose;
const confirmPath = after.CFG?.urls?.confirmTransfer || before.CFG?.urls?.confirmTransfer || cfg.confirmTransferPath;
const tokenMeta = await page.evaluate(() => {
  const antiforgery = document.querySelector('meta[name="donation-antiforgery"]');
  return {
    header: antiforgery?.getAttribute('data-header') || 'RequestVerificationToken',
    token: antiforgery?.getAttribute('content'),
  };
});
const cookies = await context.cookies();
const cookie = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
const body = {
  id: null,
  pointId,
  method: 'Transfer',
  channel: 'Tablet',
  donorKind: 'Individual',
  isAnonymous: false,
  donorName: 'QA-AUTOTEST-PROBE-' + Date.now(),
  donorPlace: '',
  donorPhone: '',
  donorEmail: '',
  boardName: '',
  onBoard: false,
  isPublic: true,
  purpose,
  content: 'probe',
  receivedAt: null,
  currencyCode: 'VND',
  amount: 100000,
  cashTendered: 0,
  cashChange: 0,
  fxAmount: 0,
  fxRate: 1,
  counted: true,
  bankAccountId,
  paymentRef: '',
  markPaid: false,
  items: [],
};
console.log('POST body ids', { pointId, bankAccountId, purpose, confirmPath });
const res = await fetch(cfg.baseUrl + confirmPath, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    accept: 'application/json',
    cookie,
    [tokenMeta.header]: tokenMeta.token,
  },
  body: JSON.stringify(body),
});
const raw = await res.text();
fs.writeFileSync(path.join(out, 'confirm-transfer-response.json'), raw);
console.log('status', res.status, 'body keys', Object.keys(JSON.parse(raw || '{}')), 'qr?', !!(JSON.parse(raw || '{}').qrImageBase64));
console.log(raw.slice(0, 800));

await browser.close();
