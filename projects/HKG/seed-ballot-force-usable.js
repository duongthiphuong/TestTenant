/**
 * Tạo phiếu UI + ép IsUseable=true bằng:
 *  1) Syncfusion MultiSelect.value = [userId]
 *  2) route intercept POST/PUT survey → patch isUseable:true
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-force-usable.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');

const BASE = seed.BASE;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `seed-ballot-force-${STAMP}`);
const PREFIX = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX }, intercepted: [] };

  // Intercept survey writes — ép IsUseable
  await page.route('**/*survey*', async (route) => {
    const req = route.request();
    const method = req.method();
    if (!['POST', 'PUT', 'PATCH'].includes(method)) return route.continue();
    const url = req.url();
    if (!/\/api\/Survey|\/odata\/survey/i.test(url)) return route.continue();
    let post = req.postData();
    if (!post) return route.continue();
    try {
      const obj = JSON.parse(post);
      obj.isUseable = true;
      obj.IsUseable = true;
      if (obj.status === 0 || obj.status === 'Draft') {
        /* keep */
      }
      const body = JSON.stringify(obj);
      report.intercepted.push({ method, url: url.slice(0, 120), before: post.slice(0, 200), after: body.slice(0, 200) });
      log('  intercept ' + method + ' → force IsUseable');
      return route.continue({ postData: body, headers: { ...req.headers(), 'content-type': 'application/json' } });
    } catch (_) {
      return route.continue();
    }
  });

  await seed.login(page, accounts.admin_A);

  // get user ids
  const ids = await page.evaluate(async (names) => {
    const res = await fetch('/api/identity/users?Filter=QA_&MaxResultCount=50', { credentials: 'include' });
    const json = await res.json();
    const items = json.items || [];
    const find = (n) => items.find((u) => (u.userName || '').toLowerCase() === n.toLowerCase());
    return { chuTri: find(names.chuTri)?.id, tv: find(names.tv)?.id, raw: items.map((u) => u.userName) };
  }, { chuTri: accounts.chu_tri.user, tv: accounts.thanh_vien.user });
  report.ids = ids;
  log('ids=' + JSON.stringify(ids));

  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);

  // mẫu
  await page.locator('.modal .e-ddl').first().click({ force: true });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const opts = [...document.querySelectorAll('li.e-list-item')].filter((e) => (e.innerText || '').trim());
    const p = opts.find((e) => /QA-AUTOTEST/i.test(e.innerText || '')) || opts.find((e) => /Template/i.test(e.innerText || '')) || opts[0];
    if (p) p.click();
  });
  await page.waitForTimeout(500);

  await page.locator('.modal #textbox_2').fill(`${PREFIX}-force`);

  await page.locator('.modal input[name="deadlineType"][value="duration"]').click({ force: true });
  await page.evaluate(() => {
    for (const [n, v] of [
      ['Hour', '1'],
      ['Minute', '0'],
    ]) {
      const el = document.querySelector(`.modal input[name="${n}"]`);
      if (!el) continue;
      el.readOnly = false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // Syncfusion set value by user id
  report.sf = await page.evaluate((ids) => {
    const out = { components: [], set: [] };
    const ej = window.ej;
    out.hasEj = !!ej;
    // tìm mọi multiselect
    const nodes = [...document.querySelectorAll('.modal .e-multiselect, .modal .e-control.e-multiselect')];
    for (const n of nodes) {
      let comp = null;
      try {
        if (ej?.base?.getComponent) comp = ej.base.getComponent(n, 'multiselect') || ej.base.getComponent(n.id, 'multiselect');
      } catch (_) {}
      out.components.push({ id: n.id, tag: n.tagName, hasComp: !!comp, value: comp?.value });
      if (comp && ids.chuTri && out.set.length === 0) {
        try {
          comp.value = [ids.chuTri];
          comp.dataBind?.();
          out.set.push({ which: 'supervisor', ok: true, value: comp.value });
        } catch (e) {
          out.set.push({ which: 'supervisor', err: String(e) });
        }
      } else if (comp && ids.tv && out.set.length === 1) {
        try {
          comp.value = [ids.tv];
          comp.dataBind?.();
          out.set.push({ which: 'participant', ok: true, value: comp.value });
        } catch (e) {
          out.set.push({ which: 'participant', err: String(e) });
        }
      }
    }
    // fallback: hidden selects
    const sels = [...document.querySelectorAll('.modal select.e-multi-hidden, .modal select[multiple]')];
    out.selects = sels.map((s) => ({ name: s.name, id: s.id, options: s.options?.length }));
    return out;
  }, ids);
  log('sf=' + JSON.stringify(report.sf).slice(0, 500));

  // nếu SF set fail — click UI với checkbox .e-frame
  if (!report.sf.set.some((s) => s.ok)) {
    async function pick(nth, hint) {
      await page.locator('.modal .e-multi-select-wrapper').nth(nth).click({ force: true });
      await page.waitForTimeout(800);
      await page.keyboard.type(hint, { delay: 40 });
      await page.waitForTimeout(1400);
      await page.evaluate((h) => {
        const it = [...document.querySelectorAll('.e-popup-open li.e-list-item')].find((e) => new RegExp(h, 'i').test(e.innerText || ''));
        if (!it) return;
        const frame = it.querySelector('.e-frame, .e-check, input[type="checkbox"]');
        (frame || it).dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        (frame || it).dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        (frame || it).click();
      }, hint);
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
    }
    await pick(0, 'QA chủ trì');
    await pick(1, 'QA Thành viên');
  }

  await shot(page, '01-filled');
  report.chips = await page.evaluate(() =>
    [...document.querySelectorAll('.modal .e-chip-info, .modal .e-chips, .modal .e-multi-select-wrapper .e-chip')].map((e) =>
      (e.innerText || '').trim()
    )
  );
  log('chips=' + JSON.stringify(report.chips));

  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(4000);
  await shot(page, '02-draft');
  let open = (await page.locator('.modal').filter({ hasText: /phiếu biểu quyết/i }).count()) > 0;
  if (open) {
    await page.locator('.modal button').filter({ hasText: /^\s*Hoàn thành\s*$/ }).click({ force: true });
    await page.waitForTimeout(4000);
    await shot(page, '02b-done');
  }

  // usable check
  const usable = await page.evaluate(async () => {
    const url = "/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true";
    const res = await fetch(url, { credentials: 'include' });
    const json = await res.json();
    return { count: json.value?.length || 0, items: (json.value || []).map((x) => ({ c: x.Content || x.content, u: x.IsUseable ?? x.isUseable })) };
  });
  report.usable = usable;
  log('usable=' + JSON.stringify(usable));

  // list
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  report.list = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return { hit: rows.find((t) => t.includes(prefix)) || null, indep: rows.filter((t) => /Độc lập/i.test(t)) };
  }, PREFIX);
  log('list hit=' + report.list.hit);

  // picker
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3500);
  await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true });
  await page.waitForTimeout(5000);
  await shot(page, '03-picker');
  report.picker = await page.evaluate((prefix) => {
    const titleEl = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    let root = titleEl;
    for (let i = 0; i < 8 && root; i++) {
      if (/Xác nhận/i.test(root.innerText || '')) break;
      root = root.parentElement;
    }
    const text = ((root || document.body).innerText || '').replace(/\s+/g, ' ');
    return { found: !!titleEl, hasPrefix: text.includes(prefix), text: text.slice(0, 1000), hasAny: /QA-AUTOTEST|Người tạo:/i.test(text) };
  }, PREFIX);
  log('picker=' + JSON.stringify({ hasPrefix: report.picker.hasPrefix, hasAny: report.picker.hasAny }));

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Force IsUseable seed',
      `- usable count: **${usable.count}** ${JSON.stringify(usable.items)}`,
      `- list hit: ${report.list.hit}`,
      `- picker hasPrefix: **${report.picker.hasPrefix}** hasAny=${report.picker.hasAny}`,
      `- intercepted: ${report.intercepted.length}`,
      `- chips: ${JSON.stringify(report.chips)}`,
      `- sf: ${JSON.stringify(report.sf).slice(0, 400)}`,
      '',
      'Picker filter: `(Status eq Draft|Active) and IsUseable eq true`',
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(usable.count > 0 || report.picker.hasPrefix ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
