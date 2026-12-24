/**
 * Bước 0 — đọc lịch sử hôm nay, cấu hình ca (Sửa ca), lịch nghỉ, SMAS, ô giờ giả lập.
 * Chỉ đọc. node --use-system-ca projects/SmartAttend/automation/step0-tz-probe.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const TODAY = '2026-12-24';
const RUN_ID = `step0-tz-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function mask(s) {
  return String(s || '')
    .replace(/admin@gmail\.com/gi, 'adm***')
    .replace(/\b[\w.+-]+@[\w.-]+\.\w+\b/g, '***@***');
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await page.waitForTimeout(800);
}
async function pickSchool(page, code = SCHOOL) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function waitList(page) {
  await page.waitForTimeout(800);
  const start = Date.now();
  while (Date.now() - start < 18000) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) return;
    await page.waitForTimeout(400);
  }
}
async function dmy(ymd) {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}
async function setHistoryDate(page, ymd) {
  const want = dmy(ymd);
  for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
    const inp = page.locator(`input[placeholder="${ph}"]`).first();
    if (!(await inp.isVisible().catch(() => false))) continue;
    await inp.click({ force: true });
    await page.waitForTimeout(200);
    await inp.fill('');
    await inp.fill(want);
    await inp.press('Enter').catch(() => {});
    await page.waitForTimeout(250);
  }
  await page.keyboard.press('Escape').catch(() => {});
}
async function readCaEdit(page, rowText) {
  const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: rowText }).first();
  if (!(await row.isVisible().catch(() => false))) return { found: false, rowText };
  await row.locator('button').first().click({ force: true });
  const m = page.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  await page.waitForTimeout(600);
  const fields = {};
  for (const id of ['name', 'startTime', 'lateFrom', 'earlyLeave', 'endTime', 'sessionName', 'shiftName']) {
    const loc = m.locator(`#${id}`);
    if (await loc.isVisible().catch(() => false)) fields[id] = await loc.inputValue().catch(() => '');
  }
  const labels = await m.locator('.ant-form-item').allInnerTexts().catch(() => []);
  const checks = await m.locator('input[type="checkbox"]').evaluateAll((els) =>
    els.map((el) => ({ checked: el.checked, label: (el.closest('label')?.innerText || el.parentElement?.innerText || '').replace(/\s+/g, ' ').trim() })),
  );
  const text = (await m.innerText()).replace(/\s+/g, ' ').trim();
  await page.screenshot({ path: path.join(OUT, `ca-${rowText.replace(/\s+/g, '-').slice(0, 40)}.png`) });
  await m.getByRole('button', { name: /^Hủy$/ }).click({ timeout: 3000 }).catch(() => page.keyboard.press('Escape'));
  await page.waitForTimeout(400);
  return { found: true, rowText, fields, labels: labels.map((t) => t.replace(/\s+/g, ' ').trim()), checks, text: text.slice(0, 800) };
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const out = { runId: RUN_ID, today: TODAY, school: SCHOOL };
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });

try {
  const httpWeb = await fetch(BASE, { redirect: 'manual' }).then((r) => r.status).catch((e) => String(e));
  const httpTerm = await fetch(TERM, { redirect: 'manual' }).then((r) => r.status).catch((e) => String(e));
  out.http = { web: httpWeb, term: httpTerm };

  await loginWeb(web, cred.user, cred.pass);
  out.scope = mask(await pickSchool(web));
  out.dashboard = mask((await pageText(web)).slice(0, 400));
  await web.screenshot({ path: path.join(OUT, 'STEP0__dashboard.png') });

  // Ca — lưới + Sửa ca từng dòng
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitList(web);
  out.caRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  await web.screenshot({ path: path.join(OUT, 'STEP0__ca-luoi.png') });
  out.caEdit = [];
  for (const row of out.caRows) {
    const name = row.split(' ').slice(0, 4).join(' ');
    try {
      out.caEdit.push(await readCaEdit(web, row.slice(0, 40)));
    } catch (e) {
      out.caEdit.push({ found: false, row, err: String(e.message || e) });
      await web.keyboard.press('Escape').catch(() => {});
    }
  }

  // Lịch học / ngày nghỉ
  await web.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitList(web);
  out.lich = mask((await pageText(web)).slice(0, 1500));
  await web.screenshot({ path: path.join(OUT, 'STEP0__lich-hoc.png') });

  // Lịch sử hôm nay — toàn trường
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await setHistoryDate(web, TODAY);
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await waitList(web);
  await web.waitForTimeout(1200);
  out.histToday = {
    rows: (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => mask(t.replace(/\s+/g, ' ').trim())),
    text: mask((await pageText(web)).slice(0, 800)),
    hasDelete: await web.locator('button[aria-label="Xóa"], button').filter({ hasText: /^Xóa$|^Xoá$/ }).count().catch(() => 0),
  };
  await web.screenshot({ path: path.join(OUT, 'STEP0__hist-today.png') });

  // Học sinh — vài hàng đầu + tiền tố QA
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitList(web);
  const hsSearch = web.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"]').first();
  if (await hsSearch.isVisible().catch(() => false)) {
    await hsSearch.fill('QA-AUTOTEST');
    await web.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await waitList(web);
  }
  out.hsQa = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim())).slice(0, 20);
  await web.screenshot({ path: path.join(OUT, 'STEP0__hs-qa.png') });
  if (await hsSearch.isVisible().catch(() => false)) {
    await hsSearch.fill('');
    await web.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await waitList(web);
  }
  out.hsSample = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim())).slice(0, 8);

  // Thiết bị trường
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitList(web);
  out.tb = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).slice(0, 12);
  await web.screenshot({ path: path.join(OUT, 'STEP0__tb.png') });

  // SMAS kết nối
  await web.goto(`${BASE}/ket-noi`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitList(web);
  out.ketNoi = mask((await pageText(web)).slice(0, 900));
  await web.screenshot({ path: path.join(OUT, 'STEP0__ket-noi.png') });

  // Giả lập — ô giờ
  await loginTerm(term, cred.termKey);
  out.termList = mask((await pageText(term)).slice(0, 800));
  await term.screenshot({ path: path.join(OUT, 'STEP0__term-list.png') });
  const firstLink = term.locator('table a, tbody a').first();
  if (await firstLink.isVisible().catch(() => false)) {
    await firstLink.click();
    await term.waitForTimeout(800);
    await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click().catch(() => {});
    await term.waitForTimeout(500);
    const at = term.locator('input[name="at"]');
    out.simAt = {
      visible: await at.isVisible().catch(() => false),
      type: await at.getAttribute('type').catch(() => null),
      step: await at.getAttribute('step').catch(() => null),
      value: await at.inputValue().catch(() => ''),
    };
    const labels = await term.locator('label, .form-label, .col-form-label').allInnerTexts().catch(() => []);
    out.simLabels = labels.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 30);
    out.simBody = mask((await pageText(term)).slice(0, 900));
    await term.screenshot({ path: path.join(OUT, 'STEP0__term-sim.png') });
  }

  // Trường hth đối chứng ca (không chạy)
  await pickSchool(web, '91828678');
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web, '91828678');
  await waitList(web);
  out.caHth = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: 'Bước 0 timezone/ca đêm — chỉ đọc',
  });
  fs.writeFileSync(path.join(OUT, 'STEP0.json'), JSON.stringify({ vt, ...out }, null, 2));
  fs.writeFileSync(path.join(OUT, 'STEP0.md'), `${khoiMarkdown(vt)}\n\n# Bước 0\n\n\`\`\`json\n${JSON.stringify(out, null, 2).slice(0, 20000)}\n\`\`\`\n`);
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    http: out.http,
    scope: out.scope,
    caRows: out.caRows,
    caEdit: (out.caEdit || []).map((c) => ({ found: c.found, fields: c.fields, checks: c.checks, text: (c.text || '').slice(0, 220) })),
    histTodayN: (out.histToday?.rows || []).length,
    histToday: out.histToday?.rows,
    histHasDelete: out.histToday?.hasDelete,
    hsQa: out.hsQa,
    tb: out.tb,
    simAt: out.simAt,
    caHth: out.caHth,
    ketNoiSlice: (out.ketNoi || '').slice(0, 280),
    lichSlice: (out.lich || '').slice(0, 280),
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
