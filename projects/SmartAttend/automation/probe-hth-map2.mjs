/**
 * Map PIN máy ↔ hồ sơ HS; dump mã HS (không họ tên); đối chiếu lịch sử HS61840204.
 * node --use-system-ca projects/SmartAttend/automation/probe-hth-map2.mjs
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
const RUN_ID = `probe-hth-map2-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1001')
    .replace(/\bTrang\b/g, 'HS-618')
    .replace(/admin@gmail\.com/gi, 'adm***');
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
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function waitList(page) {
  await page.waitForTimeout(700);
  const start = Date.now();
  while (Date.now() - start < 15000) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) {
      const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
      if (n > 0) return n;
      if (await page.getByText(/Không tìm thấy|Không có dữ liệu/i).first().isVisible().catch(() => false)) return 0;
    }
    await page.waitForTimeout(300);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const out = { runId: RUN_ID, url: BASE };

try {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
  out.machineKpi = mask((await pageText(term)).match(/NGƯỜI DÙNG[\s\S]{0,80}CHẾ ĐỘ ĐẨY/)?.[0] || '');
  await term.getByRole('tab', { name: 'Người dùng' }).click();
  await term.waitForTimeout(800);
  out.userTable = await term.evaluate(() => {
    const heads = [...document.querySelectorAll('#tab-users table thead th, table thead th')].map((th) => (th.innerText || '').trim());
    const rows = [...document.querySelectorAll('#tab-users table tbody tr, table tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()),
    );
    return { heads, rows };
  });
  out.userTable.rows = out.userTable.rows.map((r) => r.map((c) => mask(c)));
  await term.screenshot({ path: path.join(OUT, 'users.png'), fullPage: true });

  await term.getByRole('tab', { name: 'Giả lập' }).click();
  await term.waitForTimeout(500);
  out.punchForm = await term.evaluate(() => {
    const vis = (el) => !!(el.offsetParent || el.getClientRects().length);
    return {
      checks: [...document.querySelectorAll('input[type="checkbox"]')].map((el) => ({
        id: el.id, name: el.name, checked: el.checked, visible: vis(el),
        label: (el.closest('label')?.innerText || el.parentElement?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      })),
      inputs: [...document.querySelectorAll('input, select, textarea')].map((el) => ({
        name: el.getAttribute('name') || el.id || '',
        type: el.getAttribute('type') || el.tagName,
        visible: vis(el),
        ph: el.getAttribute('placeholder') || '',
      })),
    };
  });
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Mật khẩu' });
  await term.waitForTimeout(400);
  out.pwdForm = await term.evaluate(() =>
    [...document.querySelectorAll('input, select')].map((el) => ({
      name: el.getAttribute('name') || el.id || '',
      type: el.getAttribute('type') || el.tagName,
      visible: !!(el.offsetParent || el.getClientRects().length),
      ph: el.getAttribute('placeholder') || '',
    })),
  );
  await term.screenshot({ path: path.join(OUT, 'form-pwd.png'), fullPage: true });

  await loginWeb(web, cred.user, cred.pass);
  out.school = await pickSchool(web);

  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitList(web);
  const pageSize = web.locator('.ant-pagination-options .ant-select, .ant-select').filter({ hasText: /trang/ }).first();
  // tăng page size nếu có
  const sizeSel = web.locator('.ant-pagination-options .ant-select').first();
  if (await sizeSel.isVisible().catch(() => false)) {
    await sizeSel.click();
    await web.waitForTimeout(300);
    const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /100|50/ }).first();
    if (await opt.isVisible().catch(() => false)) await opt.click();
    await waitList(web);
  }

  async function dumpHsPage() {
    return web.evaluate(() => {
      const heads = [...document.querySelectorAll('.ant-table-thead th')].map((th) => (th.innerText || '').replace(/\s+/g, ' ').trim());
      const idx = (name) => heads.findIndex((h) => h.includes(name));
      const iCode = idx('MÃ HỌC SINH');
      const iPin = idx('PIN');
      const iLop = idx('LỚP');
      const iFace = idx('KHUÔN MẶT');
      const iNam = idx('NĂM SINH');
      const rows = [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => {
        const tds = [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim());
        return {
          code: tds[iCode] || tds[1] || '',
          pin: tds[iPin] || '',
          lop: tds[iLop] || '',
          face: tds[iFace] || '',
          nam: tds[iNam] || '',
        };
      });
      return { heads, rows, pager: (document.body.innerText.match(/Hiển thị[^\n]+/) || [''])[0] };
    });
  }

  const codes = [];
  for (let p = 0; p < 12; p++) {
    const dump = await dumpHsPage();
    codes.push(...dump.rows);
    out.hsPager = dump.pager;
    const next = web.locator('.ant-pagination-next:not(.ant-pagination-disabled)').first();
    if (!(await next.isVisible().catch(() => false))) break;
    const disabled = await next.getAttribute('aria-disabled').catch(() => '');
    if (disabled === 'true') break;
    await next.click();
    await waitList(web);
  }
  out.hsCount = codes.length;
  out.hsCodes = codes;
  out.hsWithPin = codes.filter((r) => r.pin && r.pin !== '—');
  out.hsWithFace = codes.filter((r) => /Có/i.test(r.face));
  out.hs618inList = codes.filter((r) => /HS61840204|61840204/.test(r.code));
  out.hs6A = codes.filter((r) => /6A/.test(r.lop)).map((r) => ({ code: r.code, pin: r.pin, lop: r.lop, face: r.face, nam: r.nam }));
  await web.screenshot({ path: path.join(OUT, 'hs-list.png') });

  async function searchHs(q) {
    await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
    await waitList(web);
    const inp = web.locator('input[placeholder*="Mã"], input[placeholder*="PIN"], input[placeholder*="họ tên"]').first();
    await inp.fill(q);
    await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click();
    await waitList(web);
    const dump = await dumpHsPage();
    return { q, n: dump.rows.length, rows: dump.rows, empty: await web.getByText(/Không tìm thấy/i).first().isVisible().catch(() => false) };
  }
  out.searchControl = await searchHs('hthvietteltest-00-70');
  out.search618 = await searchHs('HS61840204');
  out.search1001 = await searchHs('1001');
  out.search6A = await searchHs('6A');
  await web.screenshot({ path: path.join(OUT, 'search-618.png') });

  // lịch sử hôm nay + tìm mã 618
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(800);
  for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
    const inp = web.locator(`input[placeholder="${ph}"]`).first();
    await inp.fill('24/12/2026');
    await inp.press('Enter').catch(() => {});
  }
  const hsInp = web.locator('input[placeholder*="Mã"], input[placeholder*="họ tên"]').first();
  if (await hsInp.isVisible().catch(() => false)) await hsInp.fill('HS61840204');
  await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click();
  await waitList(web);
  out.hist618 = {
    dates: [
      await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => ''),
      await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => ''),
    ],
    rows: (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => mask(t.replace(/\s+/g, ' ').trim())),
    pager: mask((await pageText(web)).match(/Hiển thị[^\s]*\s*[^\s]*\s*\/\s*tổng\s*\d+/)?.[0] || ''),
  };
  await web.screenshot({ path: path.join(OUT, 'hist-618.png') });

  await web.goto(`${BASE}/bao-cao/theo-buoi`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1000);
  out.theoBuoiSlice = mask((await pageText(web)).slice(0, 500));
  await web.screenshot({ path: path.join(OUT, 'theo-buoi.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: out.runId,
    error: out.error || null,
    machineKpi: out.machineKpi,
    userHeads: out.userTable?.heads,
    userRows: out.userTable?.rows,
    punchChecks: out.punchForm?.checks,
    pwdVisible: (out.pwdForm || []).filter((x) => x.visible),
    hsCount: out.hsCount,
    hsWithPin: out.hsWithPin,
    hsWithFace: out.hsWithFace,
    hs618inList: out.hs618inList,
    hs6A: out.hs6A,
    searchControl: out.searchControl,
    search618: out.search618,
    search1001: out.search1001,
    hist618: out.hist618,
  }, null, 2));
}
