// Chạy lại PUB01_289/290 theo kỳ vọng sửa ở D-19 mục 7 (đề xuất #11, D-10 mục 3). Chỉ đọc.
// Kỳ vọng: «Mã hồ sơ» là href="#", không mở thẻ mới (bấm thường + Ctrl+click); «Xem chi tiết» mở /ho-so/{mã} ở cùng thẻ.
// Bước TC ghi «chuột phải» — menu chuột phải là menu của trình duyệt, Playwright không quan sát được; đo thay bằng
// thuộc tính liên kết (href/target) + Ctrl+click (cùng hành vi «mở trong thẻ mới» của menu đó).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { chromium } = require(path.join(repo, 'node_modules/playwright-core'));
const BASE = 'https://ubmattran-caobang.ddns.net';
const API = '/api/public/dashboard/petitions';
const MA = 'KN-20260924-FECB7016';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai', stamp + '-pub01-289-290');
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

function cham(m) {
  const okMa = m.hrefMa === '#' && m.targetMa !== '_blank' && m.theSauBamMa === m.the0 && m.theSauCtrlMa === m.the0;
  const okXem = m.hrefXem === `/ho-so/${MA}` && m.urlSauXem === `/ho-so/${MA}` && m.theSauXem === m.the0 && m.chiTietHienMa !== false;
  return { okMa, okXem, dat: okMa && okXem };
}
const st = [
  cham({ hrefMa: '#', targetMa: null, the0: 1, theSauBamMa: 1, theSauCtrlMa: 1, hrefXem: `/ho-so/${MA}`, urlSauXem: `/ho-so/${MA}`, theSauXem: 1 }).dat === true,
  cham({ hrefMa: `/ho-so/${MA}`, targetMa: null, the0: 1, theSauBamMa: 1, theSauCtrlMa: 1, hrefXem: `/ho-so/${MA}`, urlSauXem: `/ho-so/${MA}`, theSauXem: 1 }).dat === false,
  cham({ hrefMa: '#', targetMa: null, the0: 1, theSauBamMa: 1, theSauCtrlMa: 2, hrefXem: `/ho-so/${MA}`, urlSauXem: `/ho-so/${MA}`, theSauXem: 1 }).dat === false,
  cham({ hrefMa: '#', targetMa: null, the0: 1, theSauBamMa: 1, theSauCtrlMa: 1, hrefXem: `/ho-so/${MA}`, urlSauXem: '/', theSauXem: 1 }).dat === false,
];
if (!st.every(Boolean)) throw new Error('self-test bộ chấm fail');

const home = await fetch(BASE + '/');
if (home.status !== 200) throw new Error('Sai hệ / site lỗi');
const m0 = new Map();
for (const s of ['ReceivedAt%20ASC', 'ReceivedAt%20DESC', 'PetitionId%20ASC', 'PetitionId%20DESC'])
  for (let k = 0; k < 3000; k += 50) {
    const j = await (await fetch(`${BASE}${API}?MaxResultCount=50&SkipCount=${k}&Sorting=${s}`)).json();
    for (const x of j.items) m0.set(x.petitionId, x);
    if (!j.items.length || k + 50 >= j.totalCount) break;
  }
const hs = m0.get(MA);
const t0 = new Date().toISOString();
const kq = [];
if (!hs) {
  for (const id of ['PUB01_289', 'PUB01_290']) kq.push({ id, status: 'Blocked', note: `Hồ sơ testData ${MA} không còn trong danh sách công khai (Data Issue)` });
} else {
  const ngay = hs.receivedAt.slice(0, 10);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('table thead').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelectorAll("table tbody a[href*='/ho-so/']").length > 0, { timeout: 30000 });
  for (const id of ['#cvFilterFrom', '#cvFilterTo']) {
    await page.locator(id).click();
    await page.locator(id).fill(ngay);
  }
  await page.getByRole('button', { name: /^Lọc$/ }).click();
  const dong = page.locator('table tbody tr', { has: page.locator(`a.cv-table__code:has-text("${MA}")`) }).first();
  await dong.waitFor({ timeout: 15000 });
  const ma = dong.locator('a.cv-table__code');
  const xem = dong.locator('a.cv-row-action');
  const m = { ngayLoc: ngay, the0: ctx.pages().length };
  m.hrefMa = await ma.getAttribute('href');
  m.targetMa = await ma.getAttribute('target');
  m.hrefXem = await xem.getAttribute('href');
  await page.addStyleTag({ content: 'table tbody td:nth-child(2){filter:blur(6px)}' });
  await dong.screenshot({ path: path.join(OUT, 'evidence', 'dong-ho-so.png') });
  const urlTruoc = page.url();
  await ma.click();
  await page.waitForTimeout(1500);
  m.theSauBamMa = ctx.pages().length;
  m.urlSauBamMa = new URL(page.url()).pathname + new URL(page.url()).hash;
  m.oTraCuuSauBamMa = await page.locator('.cv-quick-search input').first().inputValue().catch(() => null);
  m.popupXemNhanh = await page.getByText('Xem nhanh', { exact: true }).isVisible().catch(() => false);
  m.popupDungMa = m.popupXemNhanh && (await page.locator('[role=dialog], .modal, [class*=modal]').filter({ hasText: MA }).count()) > 0;
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *'))
      if (el.children.length === 0 && el.textContent.trim() === 'Người gửi' && el.nextElementSibling) el.nextElementSibling.style.filter = 'blur(6px)';
  });
  await page.screenshot({ path: path.join(OUT, 'evidence', 'sau-bam-ma.png') });
  await page.keyboard.press('Escape');
  if (page.url() !== urlTruoc) await page.goto(urlTruoc);
  const pop = ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await page.locator('table tbody tr', { has: page.locator(`a.cv-table__code:has-text("${MA}")`) }).first().locator('a.cv-table__code').click({ modifiers: ['Control'] }).catch(() => {});
  const p2 = await pop;
  m.theSauCtrlMa = ctx.pages().length;
  m.urlTheMoiCtrl = p2 ? p2.url() : null;
  if (p2) await p2.close();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.locator('table thead').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelectorAll("table tbody a[href*='/ho-so/']").length > 0, { timeout: 30000 });
  for (const id of ['#cvFilterFrom', '#cvFilterTo']) {
    await page.locator(id).click();
    await page.locator(id).fill(ngay);
  }
  await page.getByRole('button', { name: /^Lọc$/ }).click();
  const xem2 = page.locator('table tbody tr', { has: page.locator(`a.cv-table__code:has-text("${MA}")`) }).first().locator('a.cv-row-action');
  await xem2.waitFor({ timeout: 15000 });
  await xem2.click();
  await page.waitForURL(/\/ho-so\//, { timeout: 10000 }).catch(() => null);
  m.urlSauXem = new URL(page.url()).pathname;
  m.theSauXem = ctx.pages().length;
  m.chiTietHienMa = await page.waitForFunction((ma) => document.body.innerText.includes(ma) && !/Đang tải/.test(document.querySelector('main')?.innerText || document.body.innerText), MA, { timeout: 20000 }).then(() => true).catch(() => false);
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *'))
      if (el.children.length === 0 && /^Người gửi/.test(el.textContent.trim()) && el.nextElementSibling) el.nextElementSibling.style.filter = 'blur(6px)';
  });
  await page.screenshot({ path: path.join(OUT, 'evidence', 'sau-xem-chi-tiet.png') });
  await browser.close();
  const c = cham(m);
  const note = `Lọc ngày ${ngay} để đưa ${MA} lên · Mã hồ sơ: href="${m.hrefMa}" target=${m.targetMa || 'không'} · bấm: thẻ ${m.theSauBamMa}/${m.the0}, URL ${m.urlSauBamMa}, mở popup «Xem nhanh» đúng mã: ${m.popupDungMa ? 'có' : 'không'} · Ctrl+click: thẻ ${m.theSauCtrlMa}/${m.the0}${m.urlTheMoiCtrl ? ' mở ' + m.urlTheMoiCtrl : ''} · Xem chi tiết: href=${m.hrefXem} → ${m.urlSauXem}, thẻ ${m.theSauXem}/${m.the0}, trang chi tiết tải xong và hiện đúng mã: ${m.chiTietHienMa ? 'có' : 'không'} · menu chuột phải là của trình duyệt, đo qua href/target + Ctrl+click`;
  for (const id of ['PUB01_289', 'PUB01_290']) kq.push({ id, status: c.dat ? 'Passed' : 'Failed', note, m });
}
const commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 2));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
  `# PUB01_289 · PUB01_290 — chạy lại theo kỳ vọng D-19 mục 7 (${stamp})`,
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}) · Commit kho kiểm thử: ${commit} · Thời điểm: ${t0}`,
  `- Tài khoản: không đăng nhập · Chromium headless · chỉ đọc · Self-test bộ chấm: ${st.length}/${st.length}`,
  '',
  '## Kết quả',
  ...kq.map((x) => `- **${x.id}: ${x.status}** — ${x.note}`),
  '',
  'Bằng chứng: `evidence/dong-ho-so.png`, `sau-bam-ma.png`, `sau-xem-chi-tiet.png` (cột 2 đã che).',
  '',
].join('\n'));
console.log(JSON.stringify({ OUT, kq: kq.map((x) => [x.id, x.status, x.note]) }, null, 1));
