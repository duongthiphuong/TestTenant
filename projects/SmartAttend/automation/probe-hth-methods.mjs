/**
 * Probe HS + máy: PIN / mặt / vân tay / thẻ, và dropdown phương thức giả lập.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '91828678';
const SERIAL = '8465561899';
const RUN_ID = `probe-hth-methods-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function maskName(s) {
  return String(s || '').replace(/Bùi Hữu Hải/g, 'HS-00-70');
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(400);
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
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID };

try {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(600);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
  out.machineOverview = maskName((await pageText(term)).slice(0, 500));
  await term.screenshot({ path: path.join(OUT, 'machine.png') });

  await term.getByRole('tab', { name: 'Người dùng' }).click();
  await term.waitForTimeout(1000);
  out.machineUsers = await term.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
  );
  out.machineUsers = (out.machineUsers || []).map(maskName);
  await term.screenshot({ path: path.join(OUT, 'users.png') });

  await term.getByRole('tab', { name: 'Giả lập' }).click();
  await term.waitForTimeout(600);
  out.verifyModes = await term.locator('select[name="verifyMode"] option').allInnerTexts();
  out.states = await term.locator('select[name="state"] option').allInnerTexts();
  out.pinList = await term.locator('#pinList option').evaluateAll((opts) => opts.map((o) => o.value || o.textContent));
  await term.screenshot({ path: path.join(OUT, 'gialap.png') });

  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(2000);
  const heads = await web.locator('.ant-table-thead th').allInnerTexts();
  const all = [];
  for (let p = 0; p < 12; p++) {
    const rows = await web.evaluate(() =>
      [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) =>
        [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()),
      ),
    );
    all.push(...rows);
    const next = web.locator('.ant-pagination-next:not(.ant-pagination-disabled)').first();
    if (!(await next.isVisible().catch(() => false))) break;
    await next.click();
    await web.waitForTimeout(900);
  }
  out.heads = heads;
  const enrolled = all.filter((r) => r.some((c) => c && c !== '—' && c !== 'Chưa có' && /^\d{3,}$/.test(c)));
  // keep rows that have PIN or face Có or fingerprint-looking
  out.hsInteresting = all
    .filter((cols) => cols.some((c) => /Có|1000|\d{4,}/.test(c)) && !cols.every((c) => !c || c === '—'))
    .slice(0, 30)
    .map((cols) => cols.map((c, i) => (heads[i] === 'HỌ TÊN' || /họ tên/i.test(heads[i] || '') ? maskName(c).replace(/[A-ZÀ-Ỵ][\wÀ-ỹ]+(?:\s+[A-ZÀ-Ỵ][\wÀ-ỹ]+)*/g, (m) => (m.startsWith('HS-') ? m : 'HS')) : c)));
  out.hsCount = all.length;
  out.hsWithPin = all.filter((cols) => cols.some((c) => /^\d{3,}$/.test(c))).map((cols) => ({
    code: cols.find((c) => /^hthvietteltest-|^HS\d+/i.test(c)) || cols[1],
    pin: cols.find((c) => /^\d{3,}$/.test(c)),
    face: cols.includes('Có') ? 'Có' : cols.find((c) => c === 'Chưa có' || c === 'Có') || '',
    cols: cols.map((c) => maskName(c)),
  }));
  await web.screenshot({ path: path.join(OUT, 'hs.png') });

  await web.goto(`${BASE}/quan-ly/giam-sat-nhap-lieu`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1500);
  out.gsNhap = maskName((await pageText(web)).slice(0, 600));
  await web.screenshot({ path: path.join(OUT, 'gs-nhap.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    machineOverview: out.machineOverview,
    machineUsers: out.machineUsers,
    verifyModes: out.verifyModes,
    states: out.states,
    pinList: out.pinList,
    hsCount: out.hsCount,
    hsWithPin: out.hsWithPin,
    gsNhap: out.gsNhap,
    error: out.error || null,
  }, null, 2));
}
