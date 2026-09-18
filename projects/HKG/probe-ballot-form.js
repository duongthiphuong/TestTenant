/** Dump form tạo phiếu + thử tạo bằng keyboard thuần */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `_probe-ballot-form-${Date.now()}`);
fs.mkdirSync(OUT, { recursive: true });
const PREFIX = `QA-AUTOTEST-BP-${new Date().toISOString().slice(0, 13).replace(/[-:T]/g, '')}`;

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const net = [];
  page.on('response', async (res) => {
    if (!/\/api\//i.test(res.url())) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 600);
    } catch (_) {}
    net.push({ status: res.status(), method: res.request().method(), url: res.url().slice(0, 200), body: b });
  });

  await seed.login(page, accounts.admin_A);
  await page.goto(seed.BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, '01.png'), fullPage: true });

  const dump = await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const nodes = [...root.querySelectorAll('input, textarea, select, .e-ddl, .e-multiselect, .e-input-group')];
    return nodes.map((e, i) => ({
      i,
      tag: e.tagName,
      type: e.type || '',
      id: e.id || '',
      name: e.name || '',
      readonly: !!e.readOnly,
      disabled: !!e.disabled,
      value: (e.value || '').slice(0, 40),
      placeholder: e.placeholder || '',
      role: e.getAttribute('role') || '',
      aria: e.getAttribute('aria-label') || '',
      cls: (e.className || '').toString().slice(0, 80),
      near: (e.closest('.form-group, .mb-3, .col-md-6, .col-12, .e-float-input, div')?.innerText || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 90),
    }));
  });
  fs.writeFileSync(path.join(OUT, 'form-dump.json'), JSON.stringify(dump, null, 2));

  // Chọn mẫu
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop();
    const lab = [...root.querySelectorAll('*')].find((e) => /^\s*Mẫu phiếu\s*$/i.test((e.innerText || '').trim()));
    const g = lab?.closest('div')?.querySelector('.e-input-group, .e-ddl') || root.querySelector('.e-ddl');
    if (g) g.click();
  });
  await page.waitForTimeout(800);
  await page.locator('li.e-list-item').filter({ hasText: /Template|QA-AUTOTEST/i }).first().click({ force: true }).catch(async () => {
    await page.locator('li.e-list-item').first().click({ force: true });
  });
  await page.waitForTimeout(500);

  // Tab-order fill: click Tiêu đề label area then type
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop();
    const lab = [...root.querySelectorAll('label, span, .e-float-text')].find((e) => /^\s*Tiêu đề/i.test((e.innerText || '').trim()));
    const group = lab?.closest('.e-float-input, .form-group, .mb-3, div');
    const inp = [...(group?.querySelectorAll('input') || [])].find((e) => !e.readOnly && e.type !== 'checkbox');
    if (inp) {
      inp.focus();
      inp.click();
    }
  });
  await page.keyboard.type(`${PREFIX}-doc-lap`, { delay: 20 });
  await page.waitForTimeout(300);

  // radio thời gian
  await page.getByText(/Chọn thời gian biểu quyết/i).first().click({ force: true });
  await page.waitForTimeout(300);
  // spinbuttons
  const spins = page.locator('.modal input[role="spinbutton"]');
  if ((await spins.count()) >= 1) {
    await spins.nth(0).click({ force: true });
    await page.keyboard.type('1');
  }

  // Người điều hành — click non-readonly input near label
  async function typeNear(label, user) {
    const ok = await page.evaluate((lab) => {
      const root = [...document.querySelectorAll('.modal')].pop();
      const rx = new RegExp(lab, 'i');
      const labEl = [...root.querySelectorAll('label, span, div')].find((e) => {
        const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
        return rx.test(t) && t.length < 80;
      });
      if (!labEl) return false;
      const scope = labEl.closest('.form-group, .mb-3, .col, .e-multiselect, div') || labEl.parentElement;
      const inp = [...scope.querySelectorAll('input')].find((e) => !e.readOnly && e.type !== 'checkbox' && e.type !== 'hidden' && e.offsetParent);
      if (!inp) return false;
      inp.focus();
      inp.click();
      return true;
    }, label);
    if (!ok) return { ok: false };
    await page.keyboard.type(user, { delay: 30 });
    await page.waitForTimeout(1400);
    const hit = await page.locator('li.e-list-item, li[role="option"]').filter({ hasText: user }).first();
    if (await hit.count()) await hit.click({ force: true });
    else {
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
    }
    await page.waitForTimeout(400);
    return { ok: true };
  }

  const dh = await typeNear('Người điều hành', accounts.chu_tri.user);
  const vt = await typeNear('Cá nhân/Đơn vị/Nhóm biểu quyết', accounts.thanh_vien.user);

  await page.screenshot({ path: path.join(OUT, '02-filled.png'), fullPage: true });
  const afterFill = await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop();
    return {
      text: (root.innerText || '').replace(/\s+/g, ' ').slice(0, 1200),
      values: [...root.querySelectorAll('input')].filter((e) => e.offsetParent && e.type !== 'checkbox').map((e) => ({
        readonly: e.readOnly,
        value: (e.value || '').slice(0, 50),
        near: (e.closest('div')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
      })),
    };
  });

  // Lưu nháp
  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(OUT, '03-after.png'), fullPage: true });

  // check list
  await page.goto(seed.BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '04-list.png'), fullPage: true });
  const list = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return { hit: rows.find((t) => t.includes(prefix)) || null, rows: rows.slice(0, 15) };
  }, PREFIX);

  const report = { PREFIX, dumpCount: dump.length, dh, vt, afterFill, list, net: net.filter((a) => /survey|Survey|vot|ballot/i.test(a.url)).slice(-20) };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
