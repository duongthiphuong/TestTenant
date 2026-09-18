/**
 * Đọc modal chuyển trên MTTQ sau Ban→MTTQ — có chọn xã↔xã không?
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft/2026-09-16-verify-l22-l24');
const EV = path.join(OUT, 'evidence-l23c');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, parseForm, extractToken, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const MARK = `QA-AUTOTEST-L23C-${Date.now()}`;

const admin = new Client('l23c');
await admin.login('admin', ADMIN_PASS);

async function createHs() {
  const pg = await admin.get('/admin/Petitions/CreateManual');
  const html = await pg.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type !== 'select' || payload[name]) continue;
    const opt = f.options.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim()));
    if (opt) payload[name] = opt.value;
  }
  const lv = fields['Input.HandlingLevel']?.options?.find((o) => o.value === 'XA');
  if (lv) payload['Input.HandlingLevel'] = lv.value;
  const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
  if (sit) payload['Input.SituationStatus'] = sit.value;
  const wd = fields['Input.AreaWardId']?.options?.find((o) => /đình phong/i.test(o.text));
  if (wd) payload['Input.AreaWardId'] = wd.value;
  Object.assign(payload, {
    'Input.SenderFullName': `${MARK} S`,
    'Input.SenderPhone': '0900123123',
    'Input.SenderEmail': 'l23c@example.com',
    'Input.SenderAddress': MARK,
    'Input.Content': `${MARK} c`,
    'Input.Proposal': MARK,
    'Input.SourceNote': MARK,
    __RequestVerificationToken: token,
  });
  const aud = fields['Input.CitizenAudienceIds']?.options?.find((o) => o.value);
  const fd = new FormData();
  for (const [k, v] of Object.entries(payload)) {
    if (k === 'Input.CitizenAudienceIds') continue;
    fd.append(k, v ?? '');
  }
  if (aud) fd.append('Input.CitizenAudienceIds', aud.value);
  const res = await admin.request('/admin/Petitions/CreateManual', {
    method: 'POST',
    headers: { Referer: `${BASE}/admin/Petitions/CreateManual` },
    body: fd,
  });
  const body = await res.text();
  return {
    id: (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i)?.[1],
    code: body.replace(/<[^>]+>/g, ' ').match(/KN-\d{8}-[A-Z0-9]+/)?.[0],
  };
}

const hs = await createHs();
console.log('seed', hs);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();

async function login(u) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', u);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
  await Promise.all([page.waitForNavigation({ timeout: 30000 }).catch(() => {}), page.click('button[type="submit"]')]);
  await page.waitForTimeout(800);
}

async function clickText(s) {
  await page.evaluate((t) => {
    const el = [...document.querySelectorAll('button, a.btn')].find((e) =>
      (e.innerText || '').replace(/\s+/g, ' ').includes(t),
    );
    el?.click();
  }, s);
  await page.waitForTimeout(1200);
}

async function closeModal() {
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button:visible').filter({ hasText: /^Đóng$|^Hủy$|Close/i }).first().click({ timeout: 1000 }).catch(() => {});
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    document.querySelectorAll('.modal.show').forEach((m) => m.classList.remove('show'));
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    document.body.classList.remove('modal-open');
  }).catch(() => {});
  await page.waitForTimeout(300);
}

async function readModal() {
  return page.evaluate(() => {
    const root = document.querySelector('#modalExecuteTransition.show, [role=dialog].show, .modal.show, .e-dialog') ||
      document.querySelector('#modalExecuteTransition, [role=dialog]');
    if (!root) return { empty: true };
    const title = (root.querySelector('.modal-title, .e-dlg-header')?.innerText || '').trim();
    const labels = [...root.querySelectorAll('label, .e-float-text')].map((e) => e.innerText.trim()).filter(Boolean);
    const opts = [...root.querySelectorAll('select option, .e-list-item, [role=option], .e-dropdownbase li')]
      .map((e) => e.innerText.trim())
      .filter((t) => t && t.length < 100);
    const text = (root.innerText || '').replace(/\s+/g, ' ').slice(0, 800);
    return { title, labels, opts, text };
  });
}

// Ban path
await login('QA-AUTOTEST-ban-xa');
await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await clickText('Tiếp nhận');
await page.locator('button:visible').filter({ hasText: /^Xác nhận$/ }).first().click({ timeout: 2000 }).catch(() => {});
await page.waitForTimeout(1500);
await closeModal();
await clickText('Gửi MTTQ phân loại');
await page.locator('button:visible').filter({ hasText: /^Xác nhận$|Xác nhận chuyển/ }).first().click({ timeout: 2000 }).catch(() => {});
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(EV, 'ban-done.png'), fullPage: true });
const banText = await page.locator('body').innerText();
console.log('ban holding', (banText.match(/Đơn vị đang (?:xử lý|giữ)\s*\n?\s*([^\n]+)/i) || [])[1]);
console.log('ban step', (banText.match(/Bước hiện tại\s*\n?\s*([^\n]+)/i) || [])[1]);

await page.context().clearCookies();
await login('QA-AT-mttq-xa-a');
await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const openOk = !/404/i.test(page.url());
const btns = await page.evaluate(() =>
  [...document.querySelectorAll('button, a.btn')].map((b) => (b.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean),
);
console.log('mttq open', openOk, 'btns', btns.filter((b) => /chuyển|phối|phân loại/i.test(b)));

const targets = ['Chuyển xử lý chính', 'Chuyển HĐND', 'Chuyển lên MTTQ tỉnh', 'Giao đơn vị phối hợp', 'Giao phối hợp'];
const modals = [];
for (const t of targets) {
  if (!btns.some((b) => b.includes(t) || b === t)) continue;
  await closeModal();
  await clickText(t);
  await page.waitForTimeout(1000);
  const m = await readModal();
  await page.screenshot({ path: path.join(EV, `modal-${t.replace(/\s+/g, '_')}.png`), fullPage: true });
  modals.push({ action: t, ...m });
  console.log('MODAL', t, 'title=', m.title, 'labels=', m.labels?.slice(0, 8), 'opts=', m.opts?.slice(0, 12));
  await closeModal();
}

// Look for any button mentioning xã khác / ngang
const xaBtns = btns.filter((b) => /xã khác|chuyển ngang|sang xã|mttq xã/i.test(b));
console.log('xa-like buttons', xaBtns);

function analyze(modals) {
  let hasXaToXa = false;
  let hasUnitPicker = false;
  const notes = [];
  for (const m of modals) {
    const opts = m.opts || [];
    const labels = m.labels || [];
    const unitLabel = labels.some((l) => /đơn vị nhận|chọn đơn vị|đơn vị chuyển đến|xã nhận/i.test(l));
    const unitOpts = opts.filter((o) => /ủy ban mttq|mttq việt nam xã|hđnd xã|ubnd xã|xã /i.test(o) && !/^--/.test(o));
    const otherXa = unitOpts.filter((o) => !/đình phong/i.test(o));
    if (unitLabel || unitOpts.length) hasUnitPicker = true;
    if (otherXa.length && /xã|mttq xã/i.test(m.action + m.title + labels.join(' '))) hasXaToXa = true;
    if (otherXa.length >= 1 && /xử lý chính|phối hợp|chuyển/i.test(m.action)) {
      // Chuyển xử lý chính / phối hợp có thể chọn MTTQ xã khác = đúng STT 14?
      if (otherXa.some((o) => /mttq.*xã|ủy ban mttq.*xã/i.test(o))) hasXaToXa = true;
    }
    notes.push(`${m.action}: unitLabel=${unitLabel} unitOpts=${unitOpts.length} otherXa=${otherXa.slice(0, 5).join('|')}`);
  }
  return { hasXaToXa, hasUnitPicker, notes, xaBtns };
}

const analysis = analyze(modals);
let LN_233;
if (!openOk) LN_233 = { status: 'BLOCKED', note: 'MTTQ 404' };
else if (analysis.hasXaToXa) LN_233 = { status: 'PASS', note: analysis.notes.join(' · ') };
else if (analysis.hasUnitPicker) LN_233 = { status: 'FAIL', note: `Có chọn đơn vị nhưng chưa chứng minh xã↔xã MTTQ. ${analysis.notes.join(' · ')}` };
else LN_233 = { status: 'FAIL', note: `Không picker xã khác. actions=${modals.map((m) => m.action).join(', ')}. ${analysis.notes.join(' · ')}` };

console.log('LN_233', LN_233);

// HĐND / UBND — cùng logic modal
async function roleProbe(user, tag) {
  await page.context().clearCookies();
  await login(user);
  await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const href = await page.locator('a[href*="/Petitions/Detail/"]').first().getAttribute('href').catch(() => null);
  if (!href) return { status: 'BLOCKED', note: 'no HS in list' };
  await page.goto(new URL(href, BASE).toString(), { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const rBtns = await page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn')].map((b) => (b.innerText || '').trim().replace(/\s+/g, ' ')),
  );
  const chuyen = rBtns.filter((b) => /chuyển/i.test(b) && !/xác nhận|hủy/i.test(b));
  const ms = [];
  for (const t of chuyen.slice(0, 4)) {
    await closeModal();
    await clickText(t.slice(0, 50));
    await page.waitForTimeout(900);
    ms.push({ action: t, ...(await readModal()) });
    await page.screenshot({ path: path.join(EV, `${tag}-${t.slice(0, 20).replace(/\W/g, '_')}.png`), fullPage: true });
    await closeModal();
  }
  const a = analyze(ms);
  if (a.hasXaToXa) return { status: 'PASS', note: a.notes.join(' · ') };
  if (chuyen.length && a.hasUnitPicker) return { status: 'FAIL', note: `Có DV nhưng chưa xã↔xã cùng loại. ${a.notes.join(' · ')}` };
  if (chuyen.length) return { status: 'FAIL', note: `Chuyển không phải chọn xã. ${a.notes.join(' · ')}` };
  return { status: 'FAIL', note: `Không nút chuyển. btns=${rBtns.filter((b) => !/xem thêm|đóng/i.test(b)).slice(0, 10).join(';')}` };
}

const LN_234 = await roleProbe('QA-AT-hdnd-xa-a', 'hdnd');
const LN_235 = await roleProbe('QA-AT-ubnd-xa-a', 'ubnd');

await browser.close();
if (hs.id) await admin.json('DELETE', `/api/app/petition/${hs.id}`);

const out = { at: new Date().toISOString(), hs, LN_233, LN_234, LN_235, modals, analysis };
fs.writeFileSync(path.join(OUT, 'L23-final.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ LN_233, LN_234, LN_235 }, null, 2));
