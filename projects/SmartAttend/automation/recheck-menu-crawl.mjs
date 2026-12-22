import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', 'menu-crawl-2026-12-16T07-39-45');
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2], alias: p[0] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function scopeSchool(page) {
  const scope = page.locator('.ant-select').first();
  if (!(await scope.isVisible().catch(() => false))) return;
  await scope.click().catch(() => {});
  await page.waitForTimeout(350);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /QA-AUTOTEST-TRUONG/ }).first();
  if (await opt.isVisible().catch(() => false)) await opt.click({ force: true });
  else await page.locator('.ant-select-dropdown:visible .ant-select-item-option').nth(1).click({ force: true }).catch(() => {});
  await page.waitForTimeout(1000);
}

const ROUTES = [
  { label: 'Thống kê / Dashboard', path: '/dashboard' },
  { label: 'Trường học', path: '/thiet-lap/truong' },
  { label: 'Năm học, khối, lớp', path: '/khai-bao/danh-muc' },
  { label: 'Thời gian điểm danh', path: '/thiet-lap/ca' },
  { label: 'Khu vực điểm danh', path: '/thiet-lap/khu-vuc' },
  { label: 'Thiết bị', path: '/thiet-lap/thiet-bi' },
  { label: 'Lịch học, ngày nghỉ', path: '/thiet-lap/lich-hoc' },
  { label: 'Lập lịch báo cáo', path: '/thiet-lap/lich-bao-cao' },
  { label: 'Học sinh', path: '/khai-bao/khuon-mat' },
  { label: 'Nghỉ phép, bỏ tiết', path: '/khai-bao/nghi-phep' },
  { label: 'Nhân viên', path: '/khai-bao/nhan-vien' },
  { label: 'Định danh chưa ánh xạ', path: '/khai-bao/chua-anh-xa' },
  { label: 'Giám sát thiết bị', path: '/giam-sat' },
  { label: 'Lịch sử điểm danh', path: '/bao-cao/diem-danh' },
  { label: 'Điểm danh theo buổi', path: '/bao-cao/theo-buoi' },
  // path sai lần crawl 1 — xác nhận blank
  { label: '(sai path) Lịch học cũ', path: '/khai-bao/lich-hoc' },
];

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
})).newPage();

const hits = [];
page.on('response', (r) => {
  if (r.status() < 400) return;
  if (/\.(png|css|woff2?|jpg|svg|ico)(\?|$)/i.test(r.url())) return;
  hits.push({ status: r.status(), method: r.request().method(), url: r.url().slice(0, 220) });
});

await login(page, cred.user, cred.pass);

// expand sidebar
for (const name of ['DANH MỤC', 'NHÀ TRƯỜNG', 'HỌC SINH', 'NHÂN VIÊN', 'BÁO CÁO', 'TỔNG QUAN']) {
  await page.getByText(name, { exact: false }).first().click().catch(() => {});
  await page.waitForTimeout(200);
}
const subs = page.locator('.ant-menu-submenu-title');
for (let i = 0; i < await subs.count(); i++) {
  await subs.nth(i).click().catch(() => {});
  await page.waitForTimeout(120);
}
const sidebarLinks = await page.evaluate(() => {
  const seen = new Set();
  const out = [];
  document.querySelectorAll('aside a[href], .ant-layout-sider a[href], .ant-menu a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (!href.includes('/sgddtlangson/')) return;
    const p = href.split('/sgddtlangson')[1]?.replace(/\/$/, '') || '';
    if (!p || seen.has(p)) return;
    seen.add(p);
    out.push({ label: (a.innerText || '').replace(/\s+/g, ' ').trim() || p, path: p });
  });
  return out;
});
fs.writeFileSync(path.join(OUT, 'SIDEBAR-LINKS.json'), JSON.stringify(sidebarLinks, null, 2));

const all = [...ROUTES];
for (const s of sidebarLinks) {
  if (!all.some((x) => x.path === s.path)) all.push(s);
}

const results = [];
for (const item of all) {
  hits.length = 0;
  process.stdout.write(`→ ${item.path} `);
  await page.goto(`${BASE}${item.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1800);
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});

  if (/danh-muc|lich-hoc|nghi-phep|khuon-mat|ca|khu-vuc|thiet-bi|nhan-vien/i.test(item.path)) {
    await scopeSchool(page);
  }

  const meta = await page.evaluate(() => {
    const body = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
    return {
      h1: (document.querySelector('h1, h2, .ant-page-header-heading-title')?.innerText || '').replace(/\s+/g, ' ').trim(),
      bodyLen: body.length,
      blank: body.length < 40,
      tabs: [...document.querySelectorAll('.ant-tabs-tab, [role=tab]')].map((t) => t.innerText.trim()).filter(Boolean),
      add: [...document.querySelectorAll('button')].map((b) => b.innerText.trim()).filter((t) => /^(Thêm|Tạo)/.test(t)).slice(0, 8),
    };
  });

  for (const t of meta.tabs.slice(0, 8)) {
    await page.getByRole('tab', { name: t }).first().click({ timeout: 3000 }).catch(async () => {
      await page.locator('.ant-tabs-tab').filter({ hasText: t }).first().click().catch(() => {});
    });
    await page.waitForTimeout(700);
  }

  let save403 = null;
  if (/\/thiet-lap\/lich-hoc$|\/khai-bao\/nghi-phep$/i.test(item.path)) {
    await page.getByRole('tab', { name: /Ngày nghỉ/i }).first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(800);
    const addBtn = page.locator('button').filter({ hasText: /Thêm ngày nghỉ|Thêm mới|^Thêm$/i }).first();
    if (await addBtn.isVisible().catch(() => false)) {
      await addBtn.click();
      await page.waitForTimeout(900);
      const modal = page.locator('.ant-modal:visible, [role=dialog]').last();
      if (await modal.isVisible().catch(() => false)) {
        const ts = Date.now();
        const nameItem = modal.locator('.ant-form-item').filter({ hasText: /Tên/i }).locator('input').first();
        if (await nameItem.isVisible().catch(() => false)) await nameItem.fill(`QA-AUTOTEST-CRAWL-${ts}`);
        else {
          await modal.locator('input:not([readonly]):not([type=search]):not([disabled])').first()
            .fill(`QA-AUTOTEST-CRAWL-${ts}`).catch(() => {});
        }
        const picker = modal.locator('.ant-picker').first();
        if (await picker.isVisible().catch(() => false)) {
          await picker.click();
          await page.waitForTimeout(400);
          const cells = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
          await cells.nth(3).click().catch(() => {});
          await cells.nth(5).click().catch(() => {});
        }
        const sels = modal.locator('.ant-select');
        const sc = await sels.count();
        for (let i = 0; i < Math.min(sc, 4); i++) {
          await sels.nth(i).click().catch(() => {});
          await page.waitForTimeout(250);
          await page.locator('.ant-select-dropdown:visible .ant-select-item-option:not(.ant-select-item-option-disabled)')
            .first().click({ force: true }).catch(() => {});
        }
        hits.length = 0;
        await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click();
        await page.waitForTimeout(2800);
        save403 = {
          http: [...hits],
          has403: hits.some((h) => h.status === 403),
          toast: (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => [])).join(' | '),
          val: (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => [])).join(' | '),
        };
        await page.screenshot({
          path: path.join(OUT, 'evidence', `${item.path.replace(/\//g, '-')}-save.png`),
        }).catch(() => {});
        await page.keyboard.press('Escape').catch(() => {});
        await page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng/i }).first().click().catch(() => {});
      }
    }
  }

  const http4 = [...hits];
  const status = meta.blank
    ? 'FAIL'
    : (http4.some((h) => h.status === 403) || save403?.has403)
      ? 'FAIL'
      : http4.some((h) => h.status >= 500)
        ? 'FAIL'
        : http4.length
          ? 'WARN'
          : 'PASS';

  const row = {
    ...item,
    ...meta,
    status,
    http4,
    save403,
    url: page.url(),
  };
  results.push(row);
  console.log(`${status}${save403?.has403 ? ' ⚠SAVE403' : ''}${http4.some((h) => h.status === 403) ? ' ⚠GET403' : ''} · ${meta.h1 || '(no h1)'}`);
  await page.screenshot({
    path: path.join(OUT, 'evidence', `recheck${item.path.replace(/\//g, '-')}.png`),
  }).catch(() => {});
}

await browser.close();

const pass = results.filter((r) => r.status === 'PASS').length;
const warn = results.filter((r) => r.status === 'WARN').length;
const fail = results.filter((r) => r.status === 'FAIL').length;

const md = [];
md.push('# Crawl toàn bộ menu — SmartAttend (recheck path đúng)');
md.push('');
md.push('## Dấu vân tay môi trường');
md.push('');
md.push(`- **URL đã bắn vào:** \`${BASE}\``);
md.push(`- **Thời điểm:** ${new Date().toISOString()}`);
md.push(`- **Tài khoản:** ${cred.alias}`);
md.push(`- **Ghi chú:** path đúng «Lịch học, ngày nghỉ» = \`/thiet-lap/lich-hoc\` (không phải \`/khai-bao/lich-hoc\`)`);
md.push('');
md.push(`- **Tiến độ:** ${results.length} màn · PASS ${pass} · WARN ${warn} · FAIL ${fail}`);
md.push('');
md.push('## Sidebar links thu được');
md.push('');
for (const s of sidebarLinks) md.push(`- \`${s.path}\` — ${s.label || '(no label)'}`);
md.push('');
md.push('## Chi tiết từng màn');
md.push('');
for (const r of results) {
  md.push(`### [${r.status}] ${r.label} — \`${r.path}\``);
  md.push(`- H1: ${r.h1 || '(trống)'} · bodyLen=${r.bodyLen}${r.blank ? ' · **TRANG TRẮNG**' : ''}`);
  md.push(`- URL: ${r.url}`);
  if (r.tabs?.length) md.push(`- Tabs: ${r.tabs.join(', ')}`);
  if (r.add?.length) md.push(`- Nút thêm: ${r.add.join(', ')}`);
  for (const h of (r.http4 || []).slice(0, 10)) md.push(`- HTTP ${h.status} ${h.method} ${h.url}`);
  if (r.save403) {
    md.push(`- Thử Lưu: has403=${r.save403.has403}`);
    for (const h of r.save403.http || []) md.push(`  - ${h.status} ${h.method} ${h.url}`);
    if (r.save403.toast) md.push(`  - toast: ${r.save403.toast}`);
    if (r.save403.val) md.push(`  - validation: ${r.save403.val}`);
  }
  md.push('');
}
md.push('## Liên kết bug');
md.push('');
md.push('- SA-001 / ADO #9286 — không lưu được ngày nghỉ (403)');

fs.writeFileSync(path.join(OUT, 'RECHECK-FULL.md'), md.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'RECHECK-FULL.json'), JSON.stringify({ sidebarLinks, results }, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'results', 'MENU-CRAWL-LATEST.md'), md.join('\n'), 'utf8');
console.log(`\n[xong] PASS ${pass} · WARN ${warn} · FAIL ${fail}`);
console.log(`→ ${path.join(OUT, 'RECHECK-FULL.md')}`);
