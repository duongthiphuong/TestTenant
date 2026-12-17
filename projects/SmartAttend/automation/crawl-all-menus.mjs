/**
 * Crawl toàn bộ menu SmartAttend (stag) — mở từng màn, tab, bắt 4xx/5xx/console.
 * Không dọn dữ liệu. Thử Lưu «Ngày nghỉ» / «Nghỉ phép» nếu có form (bắt 403 #9286).
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `menu-crawl-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
  await btn.waitFor({ state: 'visible', timeout: 25000 });
  await btn.click();
  await page.waitForURL(/authserver-qctech\.ddns\.net/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

function slug(s) {
  return String(s || 'x').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'x';
}

async function collectNav(page) {
  // Sidebar / menu links trong app
  return page.evaluate((base) => {
    const items = [];
    const seen = new Set();
    const sels = [
      'aside a[href]',
      'nav a[href]',
      '.ant-menu a[href]',
      '.ant-layout-sider a[href]',
      '[class*="sider"] a[href]',
      '[class*="menu"] a[href]',
      '.stitch-sidebar a[href]',
      'a[href*="/sgddtlangson/"]',
    ];
    for (const sel of sels) {
      for (const a of document.querySelectorAll(sel)) {
        let href = a.getAttribute('href') || a.href || '';
        if (!href || href === '#' || href.startsWith('javascript:')) continue;
        try {
          const u = new URL(href, location.origin);
          if (!u.pathname.includes('/sgddtlangson')) continue;
          const pathOnly = u.pathname.replace(/\/$/, '') || u.pathname;
          const key = pathOnly + u.search;
          if (seen.has(key)) continue;
          seen.add(key);
          const label = (a.innerText || a.getAttribute('aria-label') || a.title || pathOnly)
            .replace(/\s+/g, ' ').trim().slice(0, 80);
          if (!label) continue;
          // bỏ asset
          if (/\.(png|jpg|svg|css|js)$/i.test(pathOnly)) continue;
          items.push({
            label,
            path: pathOnly.replace(/^\/sgddtlangson/, '') || '/',
            full: u.href,
          });
        } catch { /* ignore */ }
      }
    }
    return items;
  }, BASE);
}

async function expandMenus(page) {
  // Mở submenu ant-menu nếu có
  const triggers = page.locator('.ant-menu-submenu-title, [aria-expanded="false"].ant-menu-submenu-title');
  const n = await triggers.count();
  for (let i = 0; i < Math.min(n, 30); i++) {
    await triggers.nth(i).click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
}

async function pageMeta(page) {
  return page.evaluate(() => {
    const h = document.querySelector('h1, h2, .ant-page-header-heading-title, [class*="page-title"]');
    const body = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
    const errUi = !!document.querySelector('.ant-result-403, .ant-result-500, .ant-result-404')
      || /403 Forbidden|Access Denied|Không có quyền|500 Internal/i.test(body.slice(0, 2000));
    const hasTable = !!document.querySelector('table tbody tr, .ant-table-row');
    const empty = /Chưa có dữ liệu|No data|Không có dữ liệu/i.test(body);
    const addBtns = [...document.querySelectorAll('button, a')]
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /^(Thêm|Thêm mới|Tạo|Tạo mới)/i.test(t) || /Thêm (ngày|khu|đơn|PIN|kết nối|năm|lớp|khối)/i.test(t))
      .slice(0, 8);
    const tabs = [...document.querySelectorAll('.ant-tabs-tab, [role=tab]')]
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 20);
    return {
      h1: (h?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 120),
      bodyLen: body.length,
      sample: body.slice(0, 180),
      errUi,
      hasTable,
      empty,
      addBtns: [...new Set(addBtns)],
      tabs: [...new Set(tabs)],
    };
  });
}

async function checkScreen(page, item, httpBucket) {
  const start = Date.now();
  httpBucket.length = 0;
  const cons = [];
  const onCons = (msg) => {
    if (msg.type() === 'error') cons.push(msg.text().slice(0, 300));
  };
  page.on('console', onCons);

  const target = item.path.startsWith('http') ? item.path : `${BASE}${item.path.startsWith('/') ? item.path : `/${item.path}`}`;
  let navErr = null;
  try {
    await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60000 });
  } catch (e) {
    navErr = e.message.slice(0, 200);
  }
  await page.waitForTimeout(1800);
  // đợi network dịu
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});

  const meta = await pageMeta(page);
  const shotName = `${slug(item.label)}__${slug(item.path)}.png`;
  const shotPath = path.join(EVID, shotName);
  await page.screenshot({ path: shotPath, fullPage: false }).catch(() => {});

  // Tabs: click lần lượt
  const tabResults = [];
  for (const tab of meta.tabs.slice(0, 8)) {
    httpBucket.length = 0;
    await page.getByRole('tab', { name: tab }).first().click({ timeout: 5000 }).catch(async () => {
      await page.locator('.ant-tabs-tab').filter({ hasText: tab }).first().click({ timeout: 3000 }).catch(() => {});
    });
    await page.waitForTimeout(1000);
    const bad = httpBucket.filter((h) => h.status >= 400);
    tabResults.push({
      tab,
      url: page.url(),
      http4xx: bad.filter((h) => h.status >= 400 && h.status < 500).map((h) => `${h.status} ${h.method} ${h.url}`),
      http5xx: bad.filter((h) => h.status >= 500).map((h) => `${h.status} ${h.method} ${h.url}`),
    });
  }

  // Thử mở Thêm (không Lưu) — trừ khi là ngày nghỉ / nghỉ phép thì thử Lưu để bắt 403
  const mutate = [];
  const trySave = /ngày nghỉ|nghỉ phép|nghỉ phép, bỏ tiết|lịch học/i.test(item.label + meta.h1);
  for (const label of meta.addBtns.slice(0, 2)) {
    httpBucket.length = 0;
    const btn = page.locator('button, a').filter({ hasText: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).first();
    if (!(await btn.isVisible().catch(() => false))) continue;
    await btn.click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(800);
    const modal = page.locator('.ant-modal:visible, [role=dialog]').last();
    const modalOpen = await modal.isVisible().catch(() => false);
    let saveResult = null;
    if (modalOpen && trySave) {
      // điền field text đơn giản
      const ts = Date.now();
      const name = `QA-AUTOTEST-CRAWL-${ts}`;
      const inputs = modal.locator('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([disabled])');
      const ic = await inputs.count();
      for (let i = 0; i < Math.min(ic, 3); i++) {
        const inp = inputs.nth(i);
        const ro = await inp.getAttribute('readonly').catch(() => null);
        const tp = await inp.getAttribute('type').catch(() => '');
        if (ro != null || tp === 'search') continue;
        await inp.fill(name).catch(() => {});
      }
      // chọn select đầu nếu có
      const sel = modal.locator('.ant-select').first();
      if (await sel.isVisible().catch(() => false)) {
        await sel.click().catch(() => {});
        await page.waitForTimeout(400);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
      }
      // khoảng ngày nếu có
      const range = modal.locator('.ant-picker').first();
      if (await range.isVisible().catch(() => false)) {
        await range.click().catch(() => {});
        await page.waitForTimeout(400);
        await page.locator('.ant-picker-cell-in-view:not(.ant-picker-cell-disabled)').first().click().catch(() => {});
        await page.locator('.ant-picker-cell-in-view:not(.ant-picker-cell-disabled)').nth(2).click().catch(() => {});
        await page.keyboard.press('Enter').catch(() => {});
      }
      httpBucket.length = 0;
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).first().click().catch(() => {});
      await page.waitForTimeout(2500);
      const bad = [...httpBucket];
      saveResult = {
        tried: true,
        http: bad.filter((h) => h.status >= 400).map((h) => `${h.status} ${h.method} ${h.url}`),
        has403: bad.some((h) => h.status === 403),
        toast: (await page.locator('.ant-message, .ant-notification').allTextContents().catch(() => [])).join(' | ').slice(0, 200),
        validation: (await page.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => [])).join(' | ').slice(0, 200),
      };
      const shotSave = path.join(EVID, `${slug(item.label)}__save.png`);
      await page.screenshot({ path: shotSave, fullPage: false }).catch(() => {});
      saveResult.shot = shotSave;
    }
    // đóng modal
    await page.keyboard.press('Escape').catch(() => {});
    await page.locator('.ant-modal:visible button').filter({ hasText: /Hủy|Đóng|Cancel/i }).first().click().catch(() => {});
    await page.waitForTimeout(400);
    mutate.push({
      button: label,
      modalOpen,
      saveResult,
      httpOnOpen: httpBucket.filter((h) => h.status >= 400).map((h) => `${h.status} ${h.method} ${h.url}`),
    });
  }

  page.off('console', onCons);

  const httpAll = [...httpBucket];
  return {
    label: item.label,
    path: item.path,
    url: page.url(),
    ms: Date.now() - start,
    navErr,
    ...meta,
    http4xx: httpAll.filter((h) => h.status >= 400 && h.status < 500).map((h) => `${h.status} ${h.method} ${h.url}`),
    http5xx: httpAll.filter((h) => h.status >= 500).map((h) => `${h.status} ${h.method} ${h.url}`),
    consoleErrors: cons.slice(0, 10),
    tabsChecked: tabResults,
    mutate,
    evidence: shotPath,
    status: navErr || meta.errUi || httpAll.some((h) => h.status === 403) || httpAll.some((h) => h.status >= 500)
      ? 'FAIL'
      : httpAll.some((h) => h.status >= 400)
        ? 'WARN'
        : 'PASS',
  };
}

async function main() {
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  const httpBucket = [];
  page.on('response', async (res) => {
    try {
      const st = res.status();
      if (st < 400) return;
      const req = res.request();
      const u = res.url();
      if (/\.(png|jpg|jpeg|gif|svg|woff2?|css|ico)(\?|$)/i.test(u)) return;
      httpBucket.push({
        status: st,
        method: req.method(),
        url: u.slice(0, 220),
      });
    } catch { /* ignore */ }
  });

  console.log(`- **URL đã bắn vào:** \`${BASE}\``);
  console.log(`[crawl] ${RUN_ID} · alias=${cred.alias}`);
  await login(page, cred.user, cred.pass);

  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await expandMenus(page);
  await page.waitForTimeout(500);

  let nav = await collectNav(page);
  // bổ sung route hay dùng nếu menu chưa lộ
  const extras = [
    { label: 'TỔNG QUAN', path: '/dashboard' },
    { label: 'Trường học', path: '/thiet-lap/truong' },
    { label: 'Năm học, khối, lớp', path: '/khai-bao/danh-muc' },
    { label: 'Thời gian điểm danh', path: '/thiet-lap/ca' },
    { label: 'Khu vực', path: '/thiet-lap/khu-vuc' },
    { label: 'Thiết bị', path: '/thiet-lap/thiet-bi' },
    { label: 'Học sinh', path: '/khai-bao/khuon-mat' },
    { label: 'Nhân viên', path: '/khai-bao/nhan-vien' },
    { label: 'Nghỉ phép, bỏ tiết', path: '/khai-bao/nghi-phep' },
    { label: 'Lịch học, ngày nghỉ', path: '/thiet-lap/lich-hoc' },
    { label: 'Báo cáo điểm danh', path: '/bao-cao/diem-danh' },
    { label: 'Thẻ RFID', path: '/khai-bao/hoc-sinh-the' },
    { label: 'Giám sát nhập liệu', path: '/quan-ly/giam-sat-nhap-lieu' },
    { label: 'Sao lưu, khôi phục', path: '/quan-ly/sao-luu' },
    { label: 'Phòng ban, tổ bộ môn', path: '/khai-bao/phong-ban' },
    { label: 'Hoạt động thiết bị', path: '/bao-cao/hoat-dong-thiet-bi' },
    { label: 'Báo cáo đã lưu', path: '/bao-cao/da-luu' },
  ];
  const seen = new Set(nav.map((n) => n.path.replace(/\/$/, '')));
  for (const e of extras) {
    const p = e.path.replace(/\/$/, '');
    if (!seen.has(p)) {
      nav.push(e);
      seen.add(p);
    }
  }

  // lọc path lạ / trùng
  nav = nav.filter((n) => n.path && n.path !== '/' && !/auth\/callback|connect\/authorize/i.test(n.path));
  nav.sort((a, b) => a.path.localeCompare(b.path));

  fs.writeFileSync(path.join(OUT, 'SITEMAP.json'), JSON.stringify(nav, null, 2), 'utf8');
  console.log(`[sitemap] ${nav.length} mục`);

  const results = [];
  for (const item of nav) {
    process.stdout.write(`→ ${item.label} (${item.path}) `);
    const r = await checkScreen(page, item, httpBucket);
    results.push(r);
    console.log(r.status + (r.http4xx.some((x) => x.startsWith('403')) || r.mutate.some((m) => m.saveResult?.has403) ? ' ⚠403' : ''));
    // về dashboard giữa các màn nếu bị đá ra login
    if (/authserver|Account\/Login/i.test(page.url())) {
      await login(page, cred.user, cred.pass);
    }
  }

  await browser.close();

  const pass = results.filter((r) => r.status === 'PASS').length;
  const warn = results.filter((r) => r.status === 'WARN').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const with403 = results.filter((r) =>
    r.http4xx.some((x) => x.startsWith('403'))
    || r.mutate.some((m) => m.saveResult?.has403)
    || r.tabsChecked.some((t) => t.http4xx.some((x) => x.startsWith('403'))));

  const lines = [];
  lines.push('# Crawl toàn bộ menu — SmartAttend');
  lines.push('');
  lines.push('## Dấu vân tay môi trường');
  lines.push('');
  lines.push(`- **URL đã bắn vào:** \`${BASE}\``);
  lines.push(`- **Thời điểm:** ${new Date().toISOString()}`);
  lines.push(`- **Tài khoản:** ${cred.alias}`);
  lines.push(`- **Run ID:** \`${RUN_ID}\``);
  lines.push(`- **Phạm vi:** mở mọi mục menu + tab; thử Lưu trên màn Ngày nghỉ / Nghỉ phép (bắt 403)`);
  lines.push('');
  lines.push(`- **Tiến độ:** ${results.length} màn · PASS ${pass} · WARN ${warn} · FAIL ${fail}`);
  lines.push(`- **Có HTTP 403:** ${with403.length} màn`);
  lines.push('');
  lines.push('## Sitemap');
  lines.push('');
  for (const n of nav) lines.push(`- \`${n.path}\` — ${n.label}`);
  lines.push('');
  if (with403.length) {
    lines.push('## Phát hiện 403');
    lines.push('');
    for (const r of with403) {
      lines.push(`### ${r.label} (\`${r.path}\`)`);
      const hits = [
        ...r.http4xx.filter((x) => x.startsWith('403')),
        ...r.mutate.flatMap((m) => (m.saveResult?.http || []).filter((x) => x.startsWith('403'))),
        ...r.tabsChecked.flatMap((t) => t.http4xx.filter((x) => x.startsWith('403'))),
      ];
      for (const h of [...new Set(hits)]) lines.push(`- ${h}`);
      if (r.mutate.some((m) => m.saveResult)) {
        const s = r.mutate.find((m) => m.saveResult)?.saveResult;
        lines.push(`- Thử Lưu: toast=\`${s.toast || '(không)'}\` · validation=\`${s.validation || '(không)'}\``);
      }
      lines.push(`- Evidence: ${r.evidence}`);
      lines.push('');
    }
  }
  lines.push('## FAIL / WARN');
  lines.push('');
  for (const r of results.filter((x) => x.status !== 'PASS')) {
    lines.push(`### [${r.status}] ${r.label} — \`${r.path}\``);
    lines.push(`- H1: ${r.h1 || '(không)'}`);
    lines.push(`- URL cuối: ${r.url}`);
    if (r.navErr) lines.push(`- Nav err: ${r.navErr}`);
    if (r.errUi) lines.push('- UI báo lỗi quyền/404/500');
    for (const h of [...r.http4xx, ...r.http5xx].slice(0, 8)) lines.push(`- HTTP ${h}`);
    if (r.consoleErrors.length) lines.push(`- Console: ${r.consoleErrors[0]}`);
    lines.push(`- Evidence: ${r.evidence}`);
    lines.push('');
  }
  lines.push('## Tất cả màn (PASS)');
  lines.push('');
  for (const r of results.filter((x) => x.status === 'PASS')) {
    lines.push(`- **${r.label}** \`${r.path}\` · H1=\`${r.h1 || '?'}\` · table=${r.hasTable} · tabs=${r.tabs.join('|') || '—'}`);
  }
  lines.push('');
  lines.push('## Liên kết');
  lines.push('');
  lines.push('- Bug ngày nghỉ 403: SA-001 / ADO #9286 trong `defects/BUG-LIST.md`');

  fs.writeFileSync(path.join(OUT, 'CRAWL-REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'CRAWL-REPORT.json'), JSON.stringify({
    runId: RUN_ID, base: BASE, alias: cred.alias, at: new Date().toISOString(),
    summary: { total: results.length, pass, warn, fail, with403: with403.length },
    sitemap: nav, results,
  }, null, 2), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'results', 'MENU-CRAWL-LATEST.md'), lines.join('\n'), 'utf8');

  console.log(`\n[xong] PASS ${pass} · WARN ${warn} · FAIL ${fail} · 403×${with403.length}`);
  console.log(`→ ${path.join(OUT, 'CRAWL-REPORT.md')}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
