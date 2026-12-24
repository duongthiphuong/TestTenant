/**
 * Mở chi tiết ADMS ATTLOG + hoạt động thiết bị + lịch sử trường Trang đối chứng.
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
const RUN_ID = `probe-hth-adms2-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
async function pickSchool(page, code) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.waitFor({ timeout: 15000 });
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
  await term.getByText('Nhật ký ADMS', { exact: true }).click();
  await term.waitForTimeout(800);
  const details = term.getByText('chi tiết');
  const n = await details.count();
  out.admsDetails = [];
  for (let i = 0; i < Math.min(n, 4); i++) {
    await details.nth(i).click();
    await term.waitForTimeout(400);
    out.admsDetails.push((await pageText(term)).slice(0, 1500));
    await term.screenshot({ path: path.join(OUT, `adms-${i}.png`) });
  }

  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web, SCHOOL);

  const tryUrls = [
    '/bao-cao/hoat-dong-thiet-bi',
    '/bao-cao/thiet-bi',
    '/bao-cao/hoat-dong',
    '/giam-sat/thiet-bi',
    '/giam-sat/truc-tiep',
    '/bao-cao/diem-danh-theo-buoi',
    '/bao-cao/theo-buoi',
    '/khai-bao/giam-sat-nhap',
  ];
  out.urls = {};
  for (const p of tryUrls) {
    const resp = await web.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch((e) => ({ err: e.message }));
    await web.waitForTimeout(900);
    const txt = await pageText(web);
    out.urls[p] = { status: resp && resp.status ? resp.status() : null, url: web.url(), h1: await web.locator('h1').first().innerText().catch(() => ''), slice: txt.slice(0, 280) };
  }

  // click sidebar items
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web, SCHOOL);
  await web.getByText('BÁO CÁO').first().click().catch(() => {});
  await web.waitForTimeout(400);
  await web.getByText('Hoạt động thiết bị').first().click().catch(() => {});
  await web.waitForTimeout(1500);
  out.hd = { url: web.url(), slice: (await pageText(web)).slice(0, 900) };
  await web.screenshot({ path: path.join(OUT, 'hd.png') });

  await web.getByText('Điểm danh theo buổi').first().click().catch(() => {});
  await web.waitForTimeout(1500);
  out.theoBuoi = { url: web.url(), slice: (await pageText(web)).slice(0, 900) };
  await web.screenshot({ path: path.join(OUT, 'theo-buoi.png') });

  await web.getByText('HỌC SINH').first().click().catch(() => {});
  await web.waitForTimeout(300);
  await web.getByText('Giám sát nhập dữ liệu').first().click().catch(() => {});
  await web.waitForTimeout(1500);
  out.gsNhap = { url: web.url(), slice: (await pageText(web)).slice(0, 900) };
  await web.screenshot({ path: path.join(OUT, 'gs-nhap.png') });

  await web.getByText('GIÁM SÁT').first().click().catch(() => {});
  await web.waitForTimeout(300);
  await web.getByText('Giám sát trực tiếp').first().click().catch(() => {});
  await web.waitForTimeout(1500);
  out.gsTt = { url: web.url(), slice: (await pageText(web)).slice(0, 900) };
  await web.screenshot({ path: path.join(OUT, 'gs-tt.png') });

  // đối chứng trường Trang — chỉ đọc lịch sử hôm nay
  await pickSchool(web, '00000000');
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web, '00000000');
  await web.waitForTimeout(1200);
  out.trangToday = {
    url: web.url(),
    rows: await web.evaluate(() =>
      [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 5),
    ),
    slice: (await pageText(web)).slice(0, 500),
  };
  await web.screenshot({ path: path.join(OUT, 'trang-today.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    admsN: (out.admsDetails || []).length,
    adms0: (out.admsDetails || [])[0]?.slice(0, 400),
    urls: out.urls,
    hd: out.hd,
    theoBuoi: out.theoBuoi,
    gsNhap: out.gsNhap,
    gsTt: out.gsTt,
    trangTodayRows: out.trangToday?.rows,
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
