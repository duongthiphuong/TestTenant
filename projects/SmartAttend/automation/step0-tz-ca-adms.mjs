/**
 * Bước 0 bổ sung: mở Sửa ca, tab Giả lập, nhật ký ADMS (chỉ đọc).
 * node --use-system-ca projects/SmartAttend/automation/step0-tz-ca-adms.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const SERIAL = '123';
const RUN_ID = `step0-tz-ca-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
    .replace(/Lý Huyền Trang/g, 'HS-PIN1000')
    .replace(/\b[\w.+-]+@[\w.-]+\.\w+\b/g, '***@***');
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
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const out = { runId: RUN_ID };
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1200);

  const names = ['Buổi sáng', 'Buổi chiều', 'chiều', 'Hành chính sáng', 'Hành chính chiều'];
  out.caEdit = [];
  for (const name of names) {
    const rows = web.locator('.ant-table-tbody .ant-table-row');
    const n = await rows.count();
    let hit = null;
    for (let i = 0; i < n; i++) {
      const txt = (await rows.nth(i).innerText()).replace(/\s+/g, ' ');
      const cells = txt.split(' ');
      if (name === 'chiều') {
        if (/\bchiều\b/.test(txt) && !/Buổi chiều/.test(txt) && !/Hành chính/.test(txt)) { hit = rows.nth(i); break; }
      } else if (txt.includes(name)) { hit = rows.nth(i); break; }
    }
    if (!hit) { out.caEdit.push({ name, found: false }); continue; }
    const editBtn = hit.locator('button').first();
    await editBtn.click({ force: true });
    const modal = web.locator('.ant-modal:visible').last();
    await modal.waitFor({ timeout: 10000 });
    await web.waitForTimeout(700);
    const inputs = await modal.locator('input').evaluateAll((els) => els.map((el) => ({
      id: el.id, name: el.name, type: el.type, value: el.value, placeholder: el.placeholder,
    })));
    const text = mask((await modal.innerText()).replace(/\s+/g, ' ').trim());
    await web.screenshot({ path: path.join(OUT, `SUA-CA__${name.replace(/\s+/g, '-')}.png`) });
    out.caEdit.push({ name, found: true, inputs, text: text.slice(0, 900) });
    await modal.getByRole('button', { name: /^Hủy$/ }).click({ timeout: 4000 }).catch(() => web.keyboard.press('Escape'));
    await web.waitForTimeout(500);
  }

  // pagination? already 5 rows
  out.caPage = mask((await pageText(web)).slice(0, 500));

  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.waitForTimeout(700);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /Chấm công 1/ }).first().click();
  await term.waitForTimeout(900);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(600);
  out.gialap = {
    atType: await term.locator('input[name="at"]').getAttribute('type').catch(() => null),
    atStep: await term.locator('input[name="at"]').getAttribute('step').catch(() => null),
    body: mask((await pageText(term)).slice(0, 1200)),
    selects: await term.locator('select').evaluateAll((els) => els.map((el) => ({
      name: el.name, options: [...el.options].map((o) => o.text).slice(0, 12),
    }))),
  };
  await term.screenshot({ path: path.join(OUT, 'STEP0__gialap.png') });

  await term.getByText('Nhật ký ADMS', { exact: true }).click().catch(() => {});
  await term.waitForTimeout(800);
  const details = term.getByText('chi tiết');
  const nd = await details.count();
  out.admsN = nd;
  out.adms = [];
  for (let i = 0; i < Math.min(nd, 6); i++) {
    await details.nth(i).click();
    await term.waitForTimeout(400);
    out.adms.push(mask((await pageText(term)).slice(0, 1800)));
    await term.screenshot({ path: path.join(OUT, `ADMS__${i}.png`) });
  }
  if (!nd) {
    out.admsList = mask((await pageText(term)).slice(0, 1500));
    await term.screenshot({ path: path.join(OUT, 'ADMS__list.png') });
  }

  // máy giờ vs UTC
  await term.locator('a, button, .nav-link').filter({ hasText: /^Tổng quan$/ }).first().click().catch(() => {});
  await term.waitForTimeout(500);
  out.clock = mask((await pageText(term)).slice(0, 500));
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'STEP0-CA.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    caEdit: (out.caEdit || []).map((c) => ({ name: c.name, found: c.found, inputs: c.inputs, text: (c.text || '').slice(0, 280) })),
    gialap: out.gialap,
    admsN: out.admsN,
    adms0: (out.adms || [])[0]?.slice(0, 500),
    clock: out.clock,
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
