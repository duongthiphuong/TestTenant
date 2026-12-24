/**
 * Đọc ADMS / giám sát nhập dữ liệu / điểm danh theo buổi sau canary.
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
const RUN_ID = `probe-hth-adms-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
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
async function pickSchool(page, code = SCHOOL) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(code)) return cur;
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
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
  await term.locator('a, button, .nav-link').filter({ hasText: /Nhật ký ADMS/ }).first().click();
  await term.waitForTimeout(1000);
  out.adms = {
    rows: await term.evaluate(() =>
      [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 25),
    ),
    slice: (await pageText(term)).slice(0, 1200),
  };
  await term.screenshot({ path: path.join(OUT, 'adms.png') });

  await term.locator('a, button, .nav-link').filter({ hasText: /Cloud Server/ }).first().click();
  await term.waitForTimeout(700);
  out.cloud = (await pageText(term)).slice(0, 900);
  await term.screenshot({ path: path.join(OUT, 'cloud.png') });

  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1500);
  out.dash = (await pageText(web)).slice(0, 700);
  await web.screenshot({ path: path.join(OUT, 'dash.png') });

  const paths = [
    ['giam-sat-nhap', '/khai-bao/giam-sat-nhap-lieu'],
    ['theo-buoi', '/bao-cao/theo-buoi'],
    ['hd-tb', '/bao-cao/hoat-dong-thiet-bi'],
    ['gs-tt', '/giam-sat/truc-tiep'],
  ];
  // discover actual paths from menu if needed
  out.pages = {};
  for (const [k, p] of paths) {
    await web.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await pickSchool(web);
    await web.waitForTimeout(1200);
    out.pages[k] = { url: web.url(), slice: (await pageText(web)).slice(0, 700) };
    await web.screenshot({ path: path.join(OUT, `${k}.png`) });
  }

  // menu click fallbacks
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  const clickMenu = async (name) => {
    await web.getByText(name, { exact: false }).first().click().catch(() => {});
    await web.waitForTimeout(1200);
  };
  await clickMenu('Giám sát nhập dữ liệu');
  out.pages.gsNhapClick = { url: web.url(), slice: (await pageText(web)).slice(0, 800) };
  await web.screenshot({ path: path.join(OUT, 'gs-nhap-click.png') });

  await clickMenu('Điểm danh theo buổi');
  out.pages.theoBuoiClick = { url: web.url(), slice: (await pageText(web)).slice(0, 800) };
  await web.screenshot({ path: path.join(OUT, 'theo-buoi-click.png') });

  await clickMenu('Hoạt động thiết bị');
  out.pages.hdClick = { url: web.url(), slice: (await pageText(web)).slice(0, 800) };
  await web.screenshot({ path: path.join(OUT, 'hd-click.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    admsRows: out.adms?.rows,
    cloud: out.cloud,
    dash: out.dash,
    pages: Object.fromEntries(Object.entries(out.pages || {}).map(([k, v]) => [k, { url: v.url, slice: (v.slice || '').slice(0, 250) }])),
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
