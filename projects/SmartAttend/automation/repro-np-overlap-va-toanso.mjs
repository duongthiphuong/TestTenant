/**
 * Tái hiện:
 * A) Nghỉ phép — trùng khoảng ngày đã có → Lưu bị chặn nhưng UI không phản hồi?
 * B) Ngày nghỉ Phạm vi Toàn Sở → 403?
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(
  ROOT,
  'results',
  `repro-np-toanso-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`,
);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function scopeTruong(page, prefer = /QA-AUTOTEST-TRUONG/) {
  await page.locator('.ant-select').first().click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: prefer }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  else await page.locator('.ant-select-dropdown:visible .ant-select-item-option').nth(1).click({ force: true });
  await page.waitForTimeout(1000);
  return (await page.locator('.ant-select').first().innerText()).replace(/\s+/g, ' ').trim();
}

async function setDateRange(page, modal, startIdx = 5, endIdx = 8) {
  const picker = modal.locator('.ant-picker').first();
  await picker.click();
  await page.waitForTimeout(400);
  const cells = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
  await cells.nth(startIdx).click();
  await page.waitForTimeout(200);
  await cells.nth(endIdx).click();
  await page.waitForTimeout(300);
}

async function pickFirstStudent(page, modal) {
  const sel = modal.locator('.ant-form-item').filter({ hasText: /Học sinh/i }).locator('.ant-select').first();
  await sel.click();
  await page.waitForTimeout(500);
  // gõ tìm seed HS nếu có
  const search = page.locator('.ant-select-dropdown:visible input').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill('QA-AUTOTEST-HS');
    await page.waitForTimeout(600);
  }
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option:not(.ant-select-item-option-disabled)').first();
  await opt.click({ force: true });
  await page.waitForTimeout(300);
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
})).newPage();

const net = [];
page.on('response', async (r) => {
  const st = r.status();
  const u = r.url();
  const m = r.request().method();
  const hit = st >= 400 || /leave|absent|holiday|calendar|nghi|permission/i.test(u);
  if (!hit || /\.(png|css|woff)/i.test(u)) return;
  let body = '';
  let post = '';
  try { body = (await r.text()).slice(0, 400); } catch { /* */ }
  try { post = (r.request().postData() || '').slice(0, 400); } catch { /* */ }
  net.push({ status: st, method: m, url: u.slice(0, 280), body, post });
});

await login(page, cred.user, cred.pass);

const report = { alias: cred.alias, A: null, B: null, out: OUT };

// ========== A: Nghỉ phép trùng khoảng ==========
await page.goto(`${BASE}/khai-bao/nghi-phep`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const scopeA = await scopeTruong(page);
console.log('A scope', scopeA);

await page.getByRole('tab', { name: /Nghỉ phép/i }).click().catch(() => {});
await page.waitForTimeout(500);

// Tạo đơn 1
net.length = 0;
await page.locator('button').filter({ hasText: /Thêm đơn|Thêm mới|^Thêm$/i }).first().click({ timeout: 15000 });
await page.waitForTimeout(1000);
let modal = page.locator('.ant-modal:visible').last();
await modal.waitFor({ state: 'visible', timeout: 10000 });
await pickFirstStudent(page, modal);
await setDateRange(page, modal, 4, 7);
const lyDo = modal.locator('.ant-form-item').filter({ hasText: /Lý do/i }).locator('input, textarea').first();
if (await lyDo.isVisible().catch(() => false)) await lyDo.fill('QA-AUTOTEST-NP-OVERLAP-1');
await page.screenshot({ path: path.join(OUT, 'evidence', 'A1-form.png') });
await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
await page.waitForTimeout(3000);
const toast1 = (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => [])).join(' | ');
const val1 = (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => [])).join(' | ');
const net1 = [...net];
await page.screenshot({ path: path.join(OUT, 'evidence', 'A1-after.png') });
await page.keyboard.press('Escape').catch(() => {});
console.log('A1 toast', toast1, 'val', val1, 'http', net1.map((n) => `${n.status} ${n.method}`));

// Tạo đơn 2 — cùng HS, khoảng chồng
net.length = 0;
await page.locator('button').filter({ hasText: /Thêm đơn|Thêm mới|^Thêm$/i }).first().click({ timeout: 15000 });
await page.waitForTimeout(1000);
modal = page.locator('.ant-modal:visible').last();
await modal.waitFor({ state: 'visible', timeout: 10000 });
await pickFirstStudent(page, modal);
await setDateRange(page, modal, 5, 8); // chồng ngày với đơn 1
if (await lyDo.isVisible().catch(() => false)) {
  await modal.locator('.ant-form-item').filter({ hasText: /Lý do/i }).locator('input, textarea').first()
    .fill('QA-AUTOTEST-NP-OVERLAP-2');
}
await page.screenshot({ path: path.join(OUT, 'evidence', 'A2-form-overlap.png') });
const beforeUrl = page.url();
await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
await page.waitForTimeout(3500);
const toast2 = (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => [])).join(' | ');
const val2 = (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => [])).join(' | ');
const modalStill = await page.locator('.ant-modal:visible').last().isVisible().catch(() => false);
const net2 = [...net];
await page.screenshot({ path: path.join(OUT, 'evidence', 'A2-after-overlap.png') });

const hasUiFeedback = !!(toast2 || val2);
const blockedSilent = net2.some((n) => n.status >= 400) && !hasUiFeedback;
const blockedWithMsg = net2.some((n) => n.status >= 400) && hasUiFeedback;
const savedAnyway = net2.some((n) => n.method === 'POST' && n.status >= 200 && n.status < 300)
  && /success|ok|đã|lưu/i.test(toast2 + (net2.find((n) => n.method === 'POST')?.body || ''));

report.A = {
  scope: scopeA,
  first: { toast: toast1, val: val1, net: net1 },
  overlap: {
    toast: toast2,
    val: val2,
    modalStill,
    net: net2,
    hasUiFeedback,
    blockedSilent,
    blockedWithMsg,
    note: !hasUiFeedback && (modalStill || net2.some((n) => n.status >= 400))
      ? 'Lưu không thành công / bị chặn nhưng KHÔNG thấy toast hay validation'
      : hasUiFeedback
        ? 'Có phản hồi UI'
        : 'Chưa rõ — xem net',
  },
};
console.log('A2', JSON.stringify(report.A.overlap, null, 2));

// ========== B: Ngày nghỉ Toàn Sở ==========
await page.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.locator('.ant-select').first().click();
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Tất cả các trường/ }).first().click({ force: true });
await page.waitForTimeout(1200);

net.length = 0;
await page.locator('button').filter({ hasText: /Thêm ngày nghỉ/i }).first().click();
await page.waitForTimeout(1000);
modal = page.locator('.ant-modal:visible').last();
await modal.waitFor({ state: 'visible', timeout: 10000 });

await modal.locator('.ant-form-item').filter({ hasText: /Phạm vi/i }).locator('.ant-select').click();
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Toàn Sở|Toàn sở/i }).first().click({ force: true });
await page.waitForTimeout(400);

const ts = Date.now();
await modal.locator('.ant-form-item').filter({ hasText: /^Tên|Tên/i }).locator('input').first()
  .fill(`QA-AUTOTEST-TOANSO-${ts}`);
await setDateRange(page, modal, 10, 12); // ngày khác để tránh trùng bản cũ
await page.screenshot({ path: path.join(OUT, 'evidence', 'B-form-toanso.png') });
net.length = 0;
await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
await page.waitForTimeout(4000);
const toastB = (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => [])).join(' | ');
const valB = (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => [])).join(' | ');
const netB = [...net];
await page.screenshot({ path: path.join(OUT, 'evidence', 'B-after-toanso.png') });

report.B = {
  toast: toastB,
  val: valB,
  has403: netB.some((n) => n.status === 403),
  net: netB,
};
console.log('B', JSON.stringify({ toast: toastB, has403: report.B.has403, net: netB.map((n) => `${n.status} ${n.method} ${n.url.slice(0, 80)}`) }, null, 2));

fs.writeFileSync(path.join(OUT, 'REPRO.json'), JSON.stringify(report, null, 2));
const md = [
  '# Tái hiện: Nghỉ phép trùng ngày + Ngày nghỉ Toàn Sở',
  '',
  `- Alias: ${cred.alias}`,
  `- OUT: ${OUT}`,
  '',
  '## A · Nghỉ phép trùng khoảng',
  `- Scope: ${scopeA}`,
  `- Lần 1 toast: ${toast1 || '(không)'} · val: ${val1 || '(không)'}`,
  `- Lần 2 (trùng) toast: ${toast2 || '(không)'} · val: ${val2 || '(không)'} · modalStill=${modalStill}`,
  `- Có phản hồi UI lần 2: **${hasUiFeedback}**`,
  `- blockedSilent: **${blockedSilent}**`,
  ...net2.map((n) => `- ${n.status} ${n.method} ${n.url}\n  - res: ${(n.body || '').slice(0, 180)}`),
  '',
  '## B · Ngày nghỉ Toàn Sở',
  `- has403: **${report.B.has403}**`,
  `- toast: ${toastB || '(không)'}`,
  ...netB.map((n) => `- ${n.status} ${n.method} ${n.url}\n  - req: ${(n.post || '').slice(0, 150)}\n  - res: ${(n.body || '').slice(0, 180)}`),
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPRO.md'), md);
fs.writeFileSync(path.join(ROOT, 'results', 'REPRO-NP-TOANSO-LATEST.md'), md);
console.log('→', path.join(OUT, 'REPRO.md'));
await browser.close();
