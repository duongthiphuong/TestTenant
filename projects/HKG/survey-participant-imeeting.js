/**
 * Khảo sát UI phía người dự trên hệ iMeeting (2026-10).
 *  Phần A — CHỈ ĐỌC trên QA-AUTOTEST-FIX-QC, 7 vai trò: menu · quyền vào màn admin · màn chi tiết/màn chờ.
 *  Phần B — trên QA-AUTOTEST-FIX-QC2 (fixture tiêu hao): chu_tri Xác nhận → vào phòng → Bắt đầu;
 *           thanh_vien / thu_ky / ho_tro xác nhận + vào phòng, bấm các mục thanh công cụ (chỉ mở, không gửi).
 *           Sau B chạy: node projects/HKG/seed-fixtures-imeeting.js --reset-qc2
 * Không bấm: Báo vắng · Ủy quyền · Lưu · Gửi · Duyệt · Từ chối · Kết thúc.
 *
 *   node projects/HKG/survey-participant-imeeting.js [--only-a]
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
const ONLY_A = process.argv.includes('--only-a');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-participant-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const ALIASES = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen', 'quan_ly'];
const ADMIN_ROUTES = ['/admin/meetings', '/admin/meeting-types', '/admin/meeting-rooms', '/admin/meeting-guests', '/admin/votings', '/admin/surveys', '/admin/document-library', '/admin/scheduler-organization', '/admin/organization-unit-calendar-managers'];
const NAV = ['Thông tin', 'QA-AUTOTEST Nội dung 1', 'Tài liệu phiên họp', 'Phiếu lấy ý kiến', 'Thành phần tham dự', 'Tài liệu cá nhân'];
const FORBIDDEN = /Báo vắng|Ủy quyền|Lưu|Gửi|Duyệt|Từ chối|Kết thúc|Xóa|Xoá|Hủy|Huỷ|Thu hồi|Đăng xuất/i;

const ACC_LINES = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
function loadAlias(alias) {
  const cells = ACC_LINES.find((l) => l.includes('`' + alias + '`')).split('|').map((s) => s.trim()).filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name.replace(/[^\w-]+/g, '_')}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

function snap(page) {
  return page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const txt = (e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim();
    const u = (a) => [...new Set(a.filter(Boolean))];
    return {
      url: location.pathname + location.search,
      headings: u([...document.querySelectorAll('h1,h2,h3,h4,h5,.ant-drawer-title,.ant-modal-title,.ant-card-head-title')].filter(vis).map(txt)).slice(0, 15),
      tabs: u([...document.querySelectorAll('.ant-tabs-tab,[role=tab]')].filter(vis).map(txt)),
      buttons: u([...document.querySelectorAll('button,a.btn,[role=button],[role=menuitem]')].filter(vis).map(txt))
        .filter((b) => b.length < 70 && !/^(Đăng xuất|Đóng menu|Thông báo|Previous|Next|Today|Day|Week|Month|Year|Agenda)$/.test(b))
        .slice(0, 70),
      toasts: u([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].filter(vis).map(txt)),
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500),
    };
  });
}

async function login(browser, alias) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const acc = loadAlias(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[type=password]', acc.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  return { ctx, page, ok: !/Account\/Login/.test(page.url()) };
}

async function sidebar(page) {
  return page.evaluate(() =>
    [...new Set([...document.querySelectorAll('aside a, aside [role=menuitem], nav a, nav [role=menuitem], .ant-menu-item, .ant-menu-submenu-title')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40))]
  );
}

async function openMeeting(page, title) {
  await page.goto(BASE + '/admin', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2500);
  let el = page.getByText(title, { exact: true }).first();
  if (!(await el.count())) {
    await page.goto(BASE + '/admin/scheduler', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(3000);
    el = page.locator('.e-appointment').filter({ hasText: title }).first();
  }
  if (!(await el.count())) return false;
  await el.click().catch(() => null);
  await page.waitForTimeout(4000);
  return true;
}

async function clickByText(page, re, scope = 'button, a, [role=button], [role=menuitem], li') {
  const loc = page.locator(scope).filter({ hasText: re });
  for (let i = 0; i < (await loc.count()); i++) {
    const b = loc.nth(i);
    if (await b.isVisible().catch(() => false)) {
      const t = (await b.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
      await b.click().catch(() => null);
      return t || true;
    }
  }
  return null;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString() }, partA: [], partB: [] };

  // ───────── Phần A — chỉ đọc ─────────
  for (const alias of ALIASES) {
    const { ctx, page, ok } = await login(browser, alias);
    const row = { alias, loginOk: ok };
    if (!ok) { report.partA.push(row); await ctx.close(); continue; }
    row.home = await snap(page);
    delete row.home.text;
    row.menu = await sidebar(page);
    row.homeShot = await shot(page, `A-${alias}-home`);
    row.adminRoutes = {};
    for (const r of ADMIN_ROUTES) {
      await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
      await page.waitForTimeout(2000);
      const s = await snap(page);
      row.adminRoutes[r] = { url: s.url, heading: s.headings.slice(0, 2).join(' / '), hasAdd: s.buttons.includes('Thêm mới'), denied: /403|không có quyền|AccessDenied|Forbidden/i.test(s.text), blank: s.text.length < 200 };
    }
    row.fixQcVisible = await openMeeting(page, 'QA-AUTOTEST-FIX-QC');
    if (row.fixQcVisible) {
      const d = await snap(page);
      row.detail = { url: d.url, headings: d.headings, buttons: d.buttons, shot: await shot(page, `A-${alias}-detail`) };
      row.nav = [];
      for (const n of NAV) {
        const hit = await clickByText(page, new RegExp('^\\s*' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'), 'li, a, [role=menuitem], .ant-menu-item, div[class*=nav] *');
        await page.waitForTimeout(1800);
        const s = await snap(page);
        row.nav.push({ item: n, clicked: !!hit, buttons: s.buttons.filter((b) => !/QA-AUTOTEST-FIX/.test(b)).slice(0, 25), text: s.text.slice(0, 400), shot: await shot(page, `A-${alias}-nav-${n}`) });
      }
    }
    report.partA.push(row);
    await ctx.close();
  }

  // Đối chứng múi giờ: phiên demo — lưới vs chi tiết (admin)
  {
    const { ctx, page } = await login(browser, 'admin_A');
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    const tz = { grid: {}, detail: {} };
    for (const t of ['QA-AUTOTEST-FIX-QC', '[DEMO-5] Công bố']) {
      tz.grid[t] = await page.evaluate((t) => { const r = [...document.querySelectorAll('tr[data-row-key]')].find((x) => x.innerText.includes(t)); return r ? r.innerText.replace(/\s+/g, ' ').slice(0, 200) : null; }, t);
    }
    await page.goto(BASE + '/admin/scheduler', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    const ev = page.locator('.e-appointment').filter({ hasText: '[DEMO-5] Công bố' }).first();
    if (await ev.count()) {
      tz.eventLabel = await ev.getAttribute('aria-label');
      await ev.click();
      await page.waitForTimeout(3500);
      tz.detail['[DEMO-5] Công bố'] = (await snap(page)).headings.slice(0, 3);
      tz.shot = await shot(page, 'TZ-demo-detail');
    }
    report.timezone = tz;
    await ctx.close();
  }

  // ───────── Phần B — fixture tiêu hao QC2 ─────────
  if (!ONLY_A) {
    const QC2 = 'QA-AUTOTEST-FIX-QC2';
    const TOOL = /^(Tài liệu|Ghi chú|Biểu quyết|Thành phần|Chat|Hỗ trợ|Điều hành|Điểm danh|Diễn biến|Phát biểu|Kết luận|Đăng ký phát biểu|Phiếu|Sơ đồ|Nội dung)/i;
    for (const alias of ['chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']) {
      const { ctx, page } = await login(browser, alias);
      const row = { alias, steps: [] };
      row.opened = await openMeeting(page, QC2);
      const s0 = await snap(page);
      row.steps.push({ step: 'detail', buttons: s0.buttons, shot: await shot(page, `B-${alias}-0-detail`) });
      const conf = await clickByText(page, /^\s*Xác nhận tham gia\s*$/);
      await page.waitForTimeout(2500);
      const ok = await clickByText(page, /^\s*(Đồng ý|Xác nhận|OK)\s*$/, '.ant-modal button, .ant-popconfirm button, .ant-popover button');
      await page.waitForTimeout(2500);
      const s1 = await snap(page);
      row.steps.push({ step: 'confirm', clicked: conf, dialogOk: ok, toasts: s1.toasts, buttons: s1.buttons, shot: await shot(page, `B-${alias}-1-confirm`) });
      const join = await clickByText(page, /Tham gia phiên họp|Vào phòng họp|Vào phiên họp/);
      await page.waitForTimeout(5000);
      const s2 = await snap(page);
      row.steps.push({ step: 'join', clicked: join, url: s2.url, headings: s2.headings, buttons: s2.buttons, toasts: s2.toasts, shot: await shot(page, `B-${alias}-2-room`) });
      if (alias === 'chu_tri') {
        const start = await clickByText(page, /^\s*Bắt đầu( phiên họp| cuộc họp)?\s*$/);
        await page.waitForTimeout(1500);
        const ok2 = await clickByText(page, /^\s*(Đồng ý|Xác nhận|OK|Bắt đầu)\s*$/, '.ant-modal button, .ant-popconfirm button, .ant-popover button');
        await page.waitForTimeout(4000);
        const s3 = await snap(page);
        row.steps.push({ step: 'start', clicked: start, dialogOk: ok2, toasts: s3.toasts, headings: s3.headings, buttons: s3.buttons, shot: await shot(page, `B-${alias}-3-start`) });
      }
      // Thanh công cụ trong phòng — chỉ mở từng mục
      const tools = (await snap(page)).buttons.filter((b) => TOOL.test(b) && !FORBIDDEN.test(b));
      row.toolbar = [];
      for (const t of tools.slice(0, 14)) {
        await clickByText(page, new RegExp('^\\s*' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'));
        await page.waitForTimeout(2000);
        const s = await snap(page);
        row.toolbar.push({ tool: t, headings: s.headings.slice(0, 4), buttons: s.buttons.slice(0, 30), text: s.text.slice(0, 300), shot: await shot(page, `B-${alias}-tool-${t}`) });
        await page.keyboard.press('Escape').catch(() => null);
        await page.waitForTimeout(600);
      }
      report.partB.push(row);
      await ctx.close();
    }
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(OUT);
  await browser.close();
})().catch((e) => {
  console.error(String(e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});
