/** Last attempt: SF value + change event + intercept IsUseable */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `_last-usable-${Date.now()}`);
const PREFIX = 'QA-AUTOTEST-BP-U' + Date.now().toString().slice(-6);
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  let intercepted = 0;

  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (!/\/api\/Survey|\/odata\/survey/i.test(url) || !['POST', 'PUT', 'PATCH'].includes(req.method())) return route.continue();
    const post = req.postData();
    if (!post) return route.continue();
    try {
      const o = JSON.parse(post);
      o.isUseable = true;
      o.IsUseable = true;
      intercepted++;
      console.log('INTERCEPT', req.method(), o.content || o.Content);
      return route.continue({ postData: JSON.stringify(o), headers: { ...req.headers(), 'content-type': 'application/json' } });
    } catch (_) {
      return route.continue();
    }
  });

  await seed.login(page, accounts.admin_A);
  await page.goto(seed.BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);
  await page.locator('.modal .e-ddl').first().click({ force: true });
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    const p =
      [...document.querySelectorAll('li.e-list-item')].find((e) => /QA-AUTOTEST|Template/i.test(e.innerText || '')) ||
      document.querySelector('li.e-list-item');
    if (p) p.click();
  });
  await page.locator('.modal #textbox_2').fill(PREFIX);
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

  const pick = await page.evaluate(async () => {
    const ej = window.ej;
    const inputs = [...document.querySelectorAll('.modal input.e-multiselect')];
    const hints = [/QA chủ trì/i, /QA Thành viên/i];
    const out = [];
    for (let i = 0; i < Math.min(2, inputs.length); i++) {
      const comp = ej.base.getComponent(inputs[i], 'multiselect');
      comp.showPopup();
      await new Promise((r) => setTimeout(r, 1600));
      let data = [];
      try {
        data = Array.isArray(comp.listData) ? comp.listData : Array.isArray(comp.dataSource) ? [...comp.dataSource] : [];
      } catch (_) {}
      const row = data.find((d) => hints[i].test(d.ParticipantName || ''));
      const id = row?.Id;
      if (!id) {
        out.push({ i, err: 'no-id' });
        continue;
      }
      comp.value = [id];
      if (comp.dataBind) comp.dataBind();
      try {
        if (typeof comp.change === 'function') comp.change({ value: [id], name: 'change', isInteracted: true });
      } catch (_) {}
      inputs[i].dispatchEvent(new Event('change', { bubbles: true }));
      try {
        comp.hidePopup();
      } catch (_) {}
      out.push({ i, value: [...comp.value], text: String(comp.text || '') });
    }
    return out;
  });
  console.log('pick', JSON.stringify(pick));
  await page.screenshot({ path: path.join(OUT, 'filled.png'), fullPage: true });

  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: path.join(OUT, 'after.png'), fullPage: true });

  const usable = await page.evaluate(async () => {
    const r = await fetch("/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true", {
      credentials: 'include',
    });
    const j = await r.json();
    return { n: j.value?.length || 0, items: (j.value || []).map((x) => ({ c: x.Content, u: x.IsUseable })) };
  });
  const qa = await page.evaluate(async (p) => {
    const r = await fetch(`/odata/survey?$filter=contains(Content,'${p}')`, { credentials: 'include' });
    const j = await r.json();
    return j.value || [];
  }, PREFIX);

  // picker check
  let picker = null;
  if (usable.n > 0) {
    await seed.gotoMeetings(page);
    const mtg = PREFIX + '-mtg';
    await seed.createDraftByCopy(page, mtg, ['QA_QC2']);
    await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(OUT, 'picker.png'), fullPage: true });
    picker = await page.evaluate((p) => {
      const t = document.body.innerText.replace(/\s+/g, ' ');
      return { has: t.includes(p), snip: t.includes('Chọn từ danh sách phiếu') ? t.slice(t.indexOf('Chọn từ danh sách phiếu'), t.indexOf('Chọn từ danh sách phiếu') + 400) : '' };
    }, PREFIX);
  }

  const result = { PREFIX, pick, intercepted, usable, qaCount: qa.length, qa, picker };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
  console.log('OUT', OUT);
  await browser.close();
  process.exit(usable.n > 0 ? 0 : 2);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
