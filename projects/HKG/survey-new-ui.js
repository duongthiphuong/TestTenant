/**
 * Khảo sát UI hệ mới (iMeeting, 2026-10) — CHỈ ĐỌC, không lưu/sửa dữ liệu.
 * Mỗi menu: URL · tiêu đề · nút · ô nhập · cột lưới · title nút hành động · tab.
 * Form «Thêm mới»: mở, ghi field, đóng bằng Hủy/Escape — không bấm Lưu.
 * node projects/HKG/survey-new-ui.js [alias]
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const ALIAS = process.argv[2] || 'admin_A';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-new-ui-${ALIAS}-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { alias, user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name.replace(/[^\w-]+/g, '_')}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function snapshot(page) {
  return page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const txt = (e) => (e.innerText || e.value || e.title || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
    const uniq = (a) => [...new Set(a.filter(Boolean))];
    return {
      url: location.pathname + location.search,
      title: document.title,
      headings: uniq([...document.querySelectorAll('h1,h2,h3,h4,h5,.page-title,.card-title,.modal-title')].filter(vis).map(txt)),
      buttons: uniq([...document.querySelectorAll('button,a.btn,[role=button]')].filter(vis).map(txt)).slice(0, 80),
      iconTitles: uniq([...document.querySelectorAll('button[title],a[title],[data-bs-original-title]')].filter(vis).map((e) => e.title || e.getAttribute('data-bs-original-title'))),
      labels: uniq([...document.querySelectorAll('label,.form-label,.col-form-label')].filter(vis).map(txt)).slice(0, 80),
      inputs: [...document.querySelectorAll('input,textarea,select')].filter(vis).map((e) => ({ tag: e.tagName, type: e.type, name: e.name || e.id, ph: e.placeholder || '', req: e.required })).slice(0, 60),
      columns: uniq([...document.querySelectorAll('th,.e-headertext,[role=columnheader]')].filter(vis).map(txt)),
      tabs: uniq([...document.querySelectorAll('[role=tab],.nav-link,.e-tab-text')].filter(vis).map(txt)),
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2500),
    };
  });
}

async function closeOverlay(page) {
  for (const re of [/^\s*Hủy\s*$/i, /^\s*Đóng\s*$/i, /^\s*Quay lại\s*$/i]) {
    const b = page.locator('.modal.show button, [role=dialog] button, .e-dialog button, .offcanvas button').filter({ hasText: re });
    if ((await b.count()) && (await b.first().isVisible().catch(() => false))) {
      await b.first().click().catch(() => null);
      await page.waitForTimeout(800);
      return;
    }
  }
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(800);
}

(async () => {
  const acc = loadAlias(ALIAS);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const httpErr = [];
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(BASE)) httpErr.push(r.status() + ' ' + r.request().method() + ' ' + r.url().replace(BASE, '').slice(0, 140));
  });
  const report = { fingerprint: { url: BASE, alias: ALIAS, time: new Date().toISOString() }, pages: [], login: {} };

  // Landing + login
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 });
  report.landing = { ...(await snapshot(page)), shot: await shot(page, '00-landing') };
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  report.login.page = { ...(await snapshot(page)), shot: await shot(page, '01-login') };
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[type=password]', acc.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(8000);
  report.login.after = { url: page.url().replace(BASE, ''), ok: !/Account\/Login/.test(page.url()) };
  if (!report.login.after.ok) {
    report.login.after.error = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
    console.log(JSON.stringify(report.login, null, 2));
    await browser.close();
    return;
  }
  report.home = { ...(await snapshot(page)), shot: await shot(page, '02-home') };

  // Menu sidebar: lấy mọi link nội bộ hiển thị
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('nav a[href], aside a[href], .sidebar a[href], .menu a[href], header a[href]')]
      .map((a) => ({ href: a.getAttribute('href'), text: (a.innerText || a.title || '').replace(/\s+/g, ' ').trim() }))
      .filter((l) => l.href && l.href.startsWith('/') && !l.href.startsWith('//'))
  );
  // Mở các nhóm menu con rồi lấy lại
  const groups = page.locator('nav [aria-expanded=false], aside [aria-expanded=false], .sidebar [aria-expanded=false]');
  for (let i = 0; i < (await groups.count()); i++) await groups.nth(i).click().catch(() => null);
  await page.waitForTimeout(800);
  const links2 = await page.evaluate(() =>
    [...document.querySelectorAll('a[href]')]
      .map((a) => ({ href: a.getAttribute('href'), text: (a.innerText || a.title || '').replace(/\s+/g, ' ').trim() }))
      .filter((l) => l.href && l.href.startsWith('/') && !l.href.startsWith('//'))
  );
  // Menu dạng nút (router): bấm từng nhãn, ghi URL
  const clicked = [];
  const LABELS = ['Phiên họp', 'Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp cá nhân', 'Lịch họp đơn vị',
    'Quản lý phiếu', 'Mẫu phiếu', 'Phiếu biểu quyết', 'Thư viện tài liệu', 'QL lịch đơn vị', 'Cấu hình', 'Quản trị', 'Trang chủ'];
  for (const label of LABELS) {
    await page.goto(BASE + '/admin', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
    await page.waitForTimeout(1500);
    for (const g of ['Quản lý phiên họp', 'Quản lý phiếu']) {
      const gl = page.locator('nav, aside, .sidebar, .lpx-sidebar').getByText(g, { exact: true }).first();
      if (await gl.count()) await gl.click().catch(() => null);
      await page.waitForTimeout(500);
    }
    const it = page.locator('nav, aside, .sidebar, .lpx-sidebar').getByText(label, { exact: true });
    for (let i = 0; i < (await it.count()); i++) {
      if (!(await it.nth(i).isVisible().catch(() => false))) continue;
      await it.nth(i).click().catch(() => null);
      await page.waitForTimeout(2000);
      const u = page.url().replace(BASE, '');
      clicked.push({ href: u, text: label });
      break;
    }
  }
  report.menuClicked = clicked;
  const seen = new Map();
  for (const l of [...links, ...links2, ...clicked]) if (!seen.has(l.href)) seen.set(l.href, l.text);
  report.menu = [...seen].map(([href, text]) => ({ href, text }));

  for (const { href, text } of report.menu) {
    if (/logout|signout|auth\/|download-app|^\/$|#|meetingId=/.test(href)) continue;
    const entry = { href, menuText: text };
    try {
      const r = await page.goto(BASE + href, { waitUntil: 'networkidle', timeout: 45000 });
      entry.status = r && r.status();
      await page.waitForTimeout(2500);
      Object.assign(entry, await snapshot(page));
      entry.shot = await shot(page, 'p' + href);
      // Thử mở form Thêm mới (không lưu)
      const add = page.locator('button, a').filter({ hasText: /^\s*(\+\s*)?Thêm mới\s*$/i }).first();
      if ((await add.count()) && (await add.isVisible().catch(() => false))) {
        await add.click().catch(() => null);
        await page.waitForTimeout(2500);
        entry.addForm = { ...(await snapshot(page)), shot: await shot(page, 'p' + href + '-add') };
        delete entry.addForm.text;
        await closeOverlay(page);
        if (!page.url().includes(href)) await page.goto(BASE + href, { waitUntil: 'networkidle' }).catch(() => null);
      }
    } catch (e) {
      entry.error = String(e).slice(0, 200);
    }
    report.pages.push(entry);
  }

  // Chi tiết 1 phiên mỗi trạng thái (chỉ mở xem)
  report.meetingDetails = [];
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
  await page.waitForTimeout(2500);
  for (const st of ['Bản nháp', 'Chờ duyệt', 'Công bố', 'Đang diễn ra', 'Hoàn thành']) {
    const row = page.locator('tr, .e-row').filter({ hasText: new RegExp(st + '\\s*$') }).first();
    if (!(await row.count())) {
      report.meetingDetails.push({ status: st, found: false });
      continue;
    }
    const actions = await row.locator('button, a').evaluateAll((els) =>
      els.map((e) => (e.title || e.getAttribute('aria-label') || e.innerText || '').trim()).filter(Boolean)
    );
    const d = { status: st, found: true, rowText: (await row.innerText()).replace(/\s+/g, ' ').slice(0, 200), rowActions: actions };
    // Mở chi tiết bằng tiêu đề
    const link = row.locator('a').first();
    if (await link.count()) {
      await link.click().catch(() => null);
      await page.waitForTimeout(3500);
      d.detail = { ...(await snapshot(page)), shot: await shot(page, 'meeting-' + st) };
      delete d.detail.text;
      d.detailText = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1500);
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(2000);
    }
    report.meetingDetails.push(d);
  }

  report.httpErrors = [...new Set(httpErr)].slice(0, 60);
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ out: OUT, menu: report.menu, pages: report.pages.map((p) => [p.href, p.status, p.headings && p.headings.slice(0, 3)]), details: report.meetingDetails.map((d) => [d.status, d.found, d.rowActions]) }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
