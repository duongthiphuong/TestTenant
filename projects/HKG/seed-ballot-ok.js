/** Chọn Syncfusion theo listData.Id (ParticipantName) + Lưu nháp + ép IsUseable */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `seed-ballot-ok-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const PREFIX = `QA-AUTOTEST-BP-${Date.now().toString().slice(-8)}`;
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const BASE = seed.BASE;

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { prefix: PREFIX, intercepted: [] };

  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (!/\/api\/Survey|\/odata\/survey/i.test(url)) return route.continue();
    if (!['POST', 'PUT', 'PATCH'].includes(req.method())) return route.continue();
    const post = req.postData();
    if (!post) return route.continue();
    try {
      const o = JSON.parse(post);
      o.isUseable = true;
      o.IsUseable = true;
      report.intercepted.push({ m: req.method(), u: url.slice(0, 100), keys: Object.keys(o) });
      log('INTERCEPT ' + req.method() + ' isUseable forced');
      return route.continue({ postData: JSON.stringify(o), headers: { ...req.headers(), 'content-type': 'application/json' } });
    } catch (_) {
      return route.continue();
    }
  });

  await seed.login(page, accounts.admin_A);
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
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
  await page.locator('.modal #textbox_2').fill(`${PREFIX}-ok`);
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

  report.pick = await page.evaluate(async () => {
    const ej = window.ej;
    const out = [];
    const inputs = [...document.querySelectorAll('.modal input.e-multiselect')];
    const hints = [/QA chủ trì/i, /QA Thành viên/i];
    for (let i = 0; i < Math.min(2, inputs.length); i++) {
      const comp = ej.base.getComponent(inputs[i], 'multiselect');
      comp.showPopup();
      await new Promise((r) => setTimeout(r, 1800));
      // lấy data từ listData / dataSource / li
      let data = [];
      try {
        data = Array.isArray(comp.listData) ? comp.listData : Array.isArray(comp.dataSource) ? [...comp.dataSource] : [];
      } catch (_) {}
      if (!data.length) {
        // parse từ DOM
        data = [...document.querySelectorAll('.e-popup-open li.e-list-item')].map((li) => ({
          ParticipantName: (li.innerText || '').replace(/\s+/g, ' ').trim(),
          Id: li.getAttribute('data-value') || li.dataset?.value,
          el: true,
        }));
      }
      const hint = hints[i];
      const row = data.find((d) => hint.test(d.ParticipantName || d.Name || d.Text || JSON.stringify(d)));
      let valueId = row?.Id || row?.id;
      if (!valueId) {
        const li = [...document.querySelectorAll('.e-popup-open li.e-list-item')].find((e) => hint.test(e.innerText || ''));
        valueId = li?.getAttribute('data-value');
        if (li) {
          // Syncfusion select
          try {
            comp.onSelect?.(null, { itemData: { Id: valueId, ParticipantName: li.innerText }, item: li });
          } catch (_) {}
          li.click();
          const fr = li.querySelector('.e-frame');
          if (fr) fr.click();
        }
      }
      if (valueId) {
        comp.value = [valueId];
        if (typeof comp.dataBind === 'function') comp.dataBind();
        if (typeof comp.updateValue === 'function') {
          try {
            comp.updateValue([valueId], true);
          } catch (_) {}
        }
      }
      await new Promise((r) => setTimeout(r, 400));
      try {
        comp.hidePopup();
      } catch (_) {}
      out.push({
        i,
        value: Array.isArray(comp.value) ? [...comp.value] : comp.value,
        text: String(comp.text || ''),
        valueId,
        dataSample: data.slice(0, 3).map((d) => ({
          Id: d.Id || d.id,
          Name: d.ParticipantName || d.Name,
          keys: Object.keys(d).slice(0, 8),
        })),
      });
    }
    return out;
  });
  log('pick=' + JSON.stringify(report.pick));

  await page.screenshot({ path: path.join(OUT, 'filled.png'), fullPage: true });
  const chips = await page.evaluate(() =>
    [...document.querySelectorAll('.modal .e-chip-info, .modal .e-multi-select-wrapper .e-chip')].map((e) => (e.innerText || '').trim())
  );
  report.chips = chips;
  log('chips=' + JSON.stringify(chips));

  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(4500);
  await page.screenshot({ path: path.join(OUT, 'after.png'), fullPage: true });

  const still = await page.locator('.modal').filter({ hasText: /phiếu biểu quyết/i }).count();
  if (still) {
    await page.locator('.modal button').filter({ hasText: /^\s*Hoàn thành\s*$/ }).click({ force: true });
    await page.waitForTimeout(4000);
  }

  report.usable = await page.evaluate(async () => {
    const res = await fetch("/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true", {
      credentials: 'include',
    });
    const j = await res.json();
    return { n: j.value?.length || 0, items: (j.value || []).map((x) => ({ c: x.Content, u: x.IsUseable, s: x.Status })) };
  });
  report.qa = await page.evaluate(async (p) => {
    const res = await fetch(`/odata/survey?$filter=contains(Content,'${p}')`, { credentials: 'include' });
    const j = await res.json();
    return (j.value || []).map((x) => ({ c: x.Content, u: x.IsUseable, s: x.Status, id: x.Id }));
  }, PREFIX);
  log('usable=' + JSON.stringify(report.usable));
  log('qa=' + JSON.stringify(report.qa));

  // picker nếu usable > 0
  if (report.usable.n > 0) {
    await seed.gotoMeetings(page);
    const mtg = `${PREFIX}-mtg`;
    await seed.createDraftByCopy(page, mtg, ['QA_QC2']);
    await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(OUT, 'picker.png'), fullPage: true });
    report.picker = await page.evaluate((p) => {
      const t = document.body.innerText.replace(/\s+/g, ' ');
      return { has: t.includes(p), snip: t.slice(t.indexOf('Chọn từ danh sách phiếu'), t.indexOf('Chọn từ danh sách phiếu') + 500) };
    }, PREFIX);
    log('picker=' + JSON.stringify(report.picker));
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      `# Seed ballot OK`,
      `- prefix ${PREFIX}`,
      `- chips ${JSON.stringify(chips)}`,
      `- usable **${report.usable.n}** ${JSON.stringify(report.usable.items)}`,
      `- qa ${JSON.stringify(report.qa)}`,
      `- intercepted ${report.intercepted.length}`,
      `- picker ${JSON.stringify(report.picker)}`,
      '',
      'Root cause picker trắng: OData `IsUseable eq true` — toàn tenant đang =0 phiếu.',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.usable.n > 0 ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
