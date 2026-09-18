/** Syncfusion MultiSelect: mở popup load data rồi selectItem / value */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `_probe-sf-${Date.now()}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const BASE = seed.BASE;
const PREFIX = `QA-AUTOTEST-BP-SF-${Date.now().toString().slice(-6)}`;

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await page.route('**/*Survey*', async (route) => {
    const req = route.request();
    if (!['POST', 'PUT', 'PATCH'].includes(req.method())) return route.continue();
    const post = req.postData();
    if (!post) return route.continue();
    try {
      const o = JSON.parse(post);
      o.isUseable = true;
      o.IsUseable = true;
      console.log('INTERCEPT', req.method(), JSON.stringify(o).slice(0, 250));
      return route.continue({ postData: JSON.stringify(o), headers: { ...req.headers(), 'content-type': 'application/json' } });
    } catch (_) {
      return route.continue();
    }
  });

  await seed.login(page, accounts.admin_A);
  const ids = await page.evaluate(async () => {
    const res = await fetch('/api/identity/users?Filter=QA_&MaxResultCount=50', { credentials: 'include' });
    const json = await res.json();
    return Object.fromEntries((json.items || []).map((u) => [u.userName, u.id]));
  });
  console.log('ids', ids);

  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);

  await page.locator('.modal .e-ddl').first().click({ force: true });
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    const p = [...document.querySelectorAll('li.e-list-item')].find((e) => /QA-AUTOTEST|Template/i.test(e.innerText || '')) || document.querySelector('li.e-list-item');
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

  // open each multiselect to load DS, then select
  const pickResult = await page.evaluate(async (ids) => {
    const ej = window.ej;
    const results = [];
    const inputs = [...document.querySelectorAll('.modal input.e-multiselect')];
    const targets = [ids.QA_chutri, ids.QA_TV];
    for (let i = 0; i < inputs.length && i < 2; i++) {
      const inp = inputs[i];
      const comp = ej.base.getComponent(inp, 'multiselect');
      if (!comp) {
        results.push({ i, err: 'no-comp' });
        continue;
      }
      // show popup to load
      comp.showPopup();
      await new Promise((r) => setTimeout(r, 1500));
      const lisBefore = document.querySelectorAll('.e-popup-open li.e-list-item').length;
      const want = targets[i];
      let setErr = null;
      try {
        comp.value = [want];
        if (typeof comp.dataBind === 'function') comp.dataBind();
      } catch (e) {
        setErr = String(e);
      }
      const hint = i === 0 ? /QA chủ trì|QA_chutri/i : /QA Thành viên|QA_TV/i;
      const lis = [...document.querySelectorAll('.e-popup-open li.e-list-item')];
      const hit = lis.find((li) => hint.test(li.innerText || ''));
      if (hit) {
        const frame = hit.querySelector('.e-frame');
        if (frame) frame.click();
        else hit.click();
      }
      await new Promise((r) => setTimeout(r, 500));
      try {
        comp.hidePopup();
      } catch (_) {}
      results.push({
        i,
        value: Array.isArray(comp.value) ? comp.value.slice() : comp.value,
        text: String(comp.text || ''),
        lisBefore,
        lisAfter: lis.length,
        setErr,
        hit: hit ? (hit.innerText || '').replace(/\s+/g, ' ').slice(0, 50) : null,
        fieldsText: comp.fields ? JSON.stringify({ text: comp.fields.text, value: comp.fields.value }) : null,
      });
    }
    return results;
  }, ids);
  console.log('pick', JSON.stringify(pickResult, null, 2));
  await page.screenshot({ path: path.join(OUT, 'filled.png'), fullPage: true });

  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(OUT, 'after.png'), fullPage: true });

  const usable = await page.evaluate(async () => {
    const res = await fetch("/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true", { credentials: 'include' });
    const j = await res.json();
    return { n: j.value?.length, items: j.value };
  });
  const allQa = await page.evaluate(async (prefix) => {
    const res = await fetch(`/odata/survey?$filter=contains(Content,'${prefix}')`, { credentials: 'include' });
    return await res.json();
  }, PREFIX);

  const report = { pickResult, usable, allQa, PREFIX };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('usable', usable.n, 'allQa', JSON.stringify(allQa).slice(0, 400));
  console.log('OUT', OUT);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
