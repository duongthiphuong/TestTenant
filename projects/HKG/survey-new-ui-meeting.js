/**
 * Khảo sát UI hệ mới — panel Quản trị + chi tiết phiên. CHỈ ĐỌC: không bấm Tham gia/Bắt đầu/Duyệt/Lưu.
 * node projects/HKG/survey-new-ui-meeting.js [alias]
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
const OUT = path.join(__dirname, 'results', `survey-new-ui-meeting-${ALIAS}-${STAMP}`);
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

async function snap(page) {
  return page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const txt = (e) => (e.innerText || e.value || e.title || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
    const uniq = (a) => [...new Set(a.filter(Boolean))];
    return {
      url: location.pathname + location.search,
      headings: uniq([...document.querySelectorAll('h1,h2,h3,h4,h5,.modal-title,.card-title,.ant-drawer-title,.ant-modal-title')].filter(vis).map(txt)),
      tabs: uniq([...document.querySelectorAll('[role=tab],.nav-link,.e-tab-text,.ant-tabs-tab')].filter(vis).map(txt)),
      buttons: uniq([...document.querySelectorAll('button,a.btn,[role=button]')].filter(vis).map(txt)).slice(0, 80),
      columns: uniq([...document.querySelectorAll('th,.e-headertext,[role=columnheader]')].filter(vis).map(txt)),
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2000),
    };
  });
}

(async () => {
  const acc = loadAlias(ALIAS);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, alias: ALIAS, time: new Date().toISOString() }, admin: [], detail: [] };

  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[type=password]', acc.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(8000);

  for (const st of ['Công bố', 'Đang diễn ra']) {
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(2500);
    const row = page.locator('tr, .e-row').filter({ hasText: new RegExp(st + '\\s*$') }).first();
    if (!(await row.count())) continue;
    const title = (await row.innerText()).replace(/\s+/g, ' ').slice(0, 120);
    await row.locator('button[aria-label="Quản trị"]').first().click().catch(() => null);
    await page.waitForTimeout(3500);
    const entry = { status: st, row: title, panel: await snap(page), shot: await shot(page, 'quantri-' + st) };
    // Duyệt qua từng tab của panel Quản trị (chỉ bấm tab)
    entry.tabs = [];
    const tabs = page.locator('.ant-tabs-tab, [role=tab], .nav-link, .e-tab-text');
    const n = await tabs.count();
    for (let i = 0; i < Math.min(n, 10); i++) {
      const t = tabs.nth(i);
      if (!(await t.isVisible().catch(() => false))) continue;
      const name = (await t.innerText().catch(() => '')).trim();
      if (!name) continue;
      await t.click().catch(() => null);
      await page.waitForTimeout(1800);
      const s = await snap(page);
      entry.tabs.push({ name, buttons: s.buttons, columns: s.columns, text: s.text.slice(0, 600), shot: await shot(page, `quantri-${st}-${i}`) });
    }
    report.admin.push(entry);
  }

  // Chi tiết phiên từ Lịch cá nhân
  await page.goto(BASE + '/admin/scheduler', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(3000);
  const evs = page.locator('.e-appointment');
  const cnt = Math.min(await evs.count(), 3);
  for (let i = 0; i < cnt; i++) {
    await page.goto(BASE + '/admin/scheduler', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(2500);
    const ev = page.locator('.e-appointment').nth(i);
    const label = (await ev.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 120);
    await ev.click().catch(() => null);
    await page.waitForTimeout(3500);
    const s = await snap(page);
    const d = { event: label, ...s, shot: await shot(page, 'detail-' + i) };
    d.tabDetails = [];
    const tabs = page.locator('.ant-tabs-tab, [role=tab], .nav-link, .e-tab-text');
    for (let j = 0; j < Math.min(await tabs.count(), 8); j++) {
      const t = tabs.nth(j);
      if (!(await t.isVisible().catch(() => false))) continue;
      const name = (await t.innerText().catch(() => '')).trim();
      if (!name) continue;
      await t.click().catch(() => null);
      await page.waitForTimeout(1500);
      const ss = await snap(page);
      d.tabDetails.push({ name, buttons: ss.buttons.slice(0, 40), text: ss.text.slice(0, 500) });
    }
    report.detail.push(d);
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(OUT);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
