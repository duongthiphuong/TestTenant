/**
 * Mở form cần tạo dữ liệu — chụp field, chưa lưu (trừ khi đã có sẵn).
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `fn-forms-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function login(page, cred) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = await top.innerText().catch(() => '');
  if (/00000000/.test(cur)) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /00000000/ }).first().click({ force: true });
  await page.waitForTimeout(900);
}

async function dumpModal(page) {
  return page.evaluate(() => {
    const m = document.querySelector('.ant-modal:not([style*="display: none"])') || document.querySelector('.ant-drawer-open');
    if (!m) return { labels: [], buttons: [], text: '' };
    const labels = [...m.querySelectorAll('.ant-form-item-label, label')].map((e) => e.innerText.trim()).filter(Boolean);
    const buttons = [...m.querySelectorAll('button')].map((e) => e.innerText.trim()).filter(Boolean);
    return { labels, buttons, text: (m.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 800) };
  });
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'discover forms cần data' });
const out = { vt, forms: {} };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await login(page, cred);
await pickSchool(page);

async function shot(name) {
  const fp = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

// HS list + face icons
await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await pickSchool(page);
out.forms.HS = {
  text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 400),
  shot: await shot('HS'),
};
const faceBtn = page.locator('.ant-table-tbody .ant-table-row').first().locator('button').first();
if (await faceBtn.isVisible().catch(() => false)) {
  await faceBtn.click({ force: true });
  await page.waitForTimeout(1000);
  out.forms.FACE = { modal: await dumpModal(page), shot: await shot('FACE') };
  await page.keyboard.press('Escape').catch(() => {});
}

// Khu vực
await page.goto(`${BASE}/thiet-lap/khu-vuc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await pickSchool(page);
out.forms.KV0 = { text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 300), shot: await shot('KV0') };
const addKv = page.locator('button').filter({ hasText: /Thêm khu vực/i }).first();
if (await addKv.isVisible().catch(() => false)) {
  await addKv.click();
  await page.waitForTimeout(800);
  out.forms.KV = { modal: await dumpModal(page), shot: await shot('KV-form') };
  await page.keyboard.press('Escape').catch(() => {});
}

// Lập lịch
await page.goto(`${BASE}/thiet-lap/lich-bao-cao`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await pickSchool(page);
out.forms.LICH0 = { text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 350), shot: await shot('LICH0') };
const edit = page.locator('.ant-table-tbody .ant-table-row button, .ant-table-tbody .ant-table-row a').first();
if (await edit.isVisible().catch(() => false)) {
  await edit.click({ force: true });
  await page.waitForTimeout(900);
  out.forms.LICH = { modal: await dumpModal(page), shot: await shot('LICH-form') };
  await page.keyboard.press('Escape').catch(() => {});
}

// Webhook
await page.goto(`${BASE}/giam-sat/canh-bao`, { waitUntil: 'domcontentloaded' }).catch(() => {});
await page.waitForTimeout(800);
if (!(await page.getByText(/Địa chỉ nhận cảnh báo|webhook|https/i).first().isVisible().catch(() => false))) {
  await page.goto(`${BASE}/thiet-lap/canh-bao`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(800);
}
// try menu
if (!(await page.getByText(/Địa chỉ nhận cảnh báo/i).first().isVisible().catch(() => false))) {
  await page.getByText('GIÁM SÁT').first().click().catch(() => {});
  await page.waitForTimeout(400);
  await page.getByText(/Địa chỉ nhận cảnh báo/i).first().click().catch(() => {});
  await page.waitForTimeout(1000);
}
out.forms.WH = {
  url: page.url(),
  text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 400),
  shot: await shot('WH'),
};

// Đồng bộ thiết bị
await page.goto(`${BASE}/quan-ly/dong-bo-thiet-bi`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await pickSchool(page);
const src = page.locator('.ant-select').filter({ hasText: /Chọn thiết bị|thiết bị/i }).first();
if (await src.isVisible().catch(() => false)) {
  await src.click();
  await page.waitForTimeout(500);
}
const opts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
out.forms.SYNC = { opts, shot: await shot('SYNC') };
await page.keyboard.press('Escape').catch(() => {});

// RFID
await page.goto(`${BASE}/khai-bao/hoc-sinh-the`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await pickSchool(page);
out.forms.RFID = {
  text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 350),
  shot: await shot('RFID'),
};

// Sao lưu
await page.goto(`${BASE}/quan-ly/sao-luu`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
await pickSchool(page);
out.forms.BK = {
  text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 400),
  shot: await shot('BK'),
};

await browser.close();
fs.writeFileSync(path.join(OUT, 'FORMS.json'), JSON.stringify(out, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT, 'FORMS.md'), `# Discover forms\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(out, null, 2)}\n\`\`\`\n`, 'utf8');
console.log(JSON.stringify({ out: OUT, keys: Object.keys(out.forms), forms: out.forms }, null, 2));
