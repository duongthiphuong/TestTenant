/**
 * Hoàn thành phiếu Độc lập Bản nháp → mở lại picker → bắt mọi XHR.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-finish-and-pick.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-finish-${STAMP}`);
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
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A' } };
  const net = [];

  page.on('request', (req) => {
    if (req.resourceType() === 'xhr' || req.resourceType() === 'fetch') {
      net.push({ t: 'req', m: req.method(), u: req.url().slice(0, 280), p: (req.postData() || '').slice(0, 500) });
    }
  });
  page.on('response', async (res) => {
    if (res.request().resourceType() !== 'xhr' && res.request().resourceType() !== 'fetch') return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 1200);
    } catch (_) {}
    net.push({ t: 'res', s: res.status(), m: res.request().method(), u: res.url().slice(0, 280), b });
  });

  await seed.login(page, accounts.admin_A);

  // --- Edit phiếu Độc lập ---
  log('[1] mở phiếu Độc lập');
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const opened = await page.evaluate(() => {
    const row = [...document.querySelectorAll('.e-row')].find((r) => /Độc lập/i.test(r.innerText || '') && /QA-AUTOTEST-BP/i.test(r.innerText || ''));
    if (!row) return null;
    const btn =
      row.querySelector('button[title="Chỉnh sửa"]') ||
      row.querySelector('button[title="Edit"]') ||
      [...row.querySelectorAll('button')].find((b) => /edit|sửa|pencil/i.test((b.title || '') + (b.className || '')));
    if (btn) {
      btn.click();
      return (row.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    }
    row.dblclick();
    return 'dblclick:' + (row.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  });
  log('  opened=' + opened);
  await page.waitForTimeout(3000);
  await shot(page, '01-edit-form');

  // Bật sync để có thể bớt bắt buộc? + điền người
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('.modal *')].find((e) => /Tự động đồng bộ từ nơi sử dụng/i.test(e.innerText || ''));
    const sw = lab?.closest('div')?.querySelector('input[type="checkbox"]');
    if (sw && !sw.checked) sw.click();
  });

  // duration
  await page.locator('.modal input[name="deadlineType"][value="duration"]').click({ force: true }).catch(() => null);
  await page.evaluate(() => {
    for (const [name, val] of [
      ['Hour', '1'],
      ['Minute', '0'],
    ]) {
      const el = document.querySelector(`.modal input[name="${name}"]`);
      if (!el) continue;
      el.readOnly = false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  // Pick multiselect bằng click wrapper + type display name + click checkbox trong popup
  async function pick(nth, hints) {
    const wrap = page.locator('.modal .e-multiselect.e-multi-select-wrapper').nth(nth);
    await wrap.click({ force: true });
    await page.waitForTimeout(1000);
    await shot(page, `pick-open-${nth}`);
    // dump popup
    const popupInfo = await page.evaluate(() => {
      const pop = document.querySelector('.e-popup-open, .e-multi-select-list-wrapper, .e-ddl.e-popup');
      return {
        hasPop: !!pop,
        text: (pop?.innerText || '').replace(/\s+/g, ' ').slice(0, 400),
        inputs: [...document.querySelectorAll('.e-popup-open input, .e-popup input')].map((e) => ({
          ph: e.placeholder,
          vis: !!(e.offsetParent || e.getClientRects().length),
          cls: (e.className || '').toString().slice(0, 40),
        })),
      };
    });
    log(`  popup[${nth}]=` + JSON.stringify(popupInfo).slice(0, 250));

    for (const hint of hints) {
      // ưu tiên input search visible
      const searchVis = page.locator('.e-popup-open input:visible, .e-popup input:visible').first();
      if (await searchVis.count()) {
        await searchVis.fill('');
        await searchVis.type(hint, { delay: 35 });
      } else {
        await page.keyboard.type(hint, { delay: 35 });
      }
      await page.waitForTimeout(1500);
      await shot(page, `pick-${nth}-${hint.replace(/\s/g, '_')}`);
      const hit = await page.evaluate((h) => {
        const nodes = [...document.querySelectorAll('.e-popup-open li, .e-popup li, .e-list-item, .e-checkbox-wrapper, label')];
        const it = nodes.find((e) => new RegExp(h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(e.innerText || ''));
        if (!it) return { ok: false, n: nodes.length, sample: nodes.slice(0, 8).map((e) => (e.innerText || '').trim().slice(0, 40)) };
        it.click();
        return { ok: true, text: (it.innerText || '').trim().slice(0, 60) };
      }, hint);
      log(`  hit[${nth}] ${hint} → ${JSON.stringify(hit)}`);
      if (hit.ok) {
        await page.waitForTimeout(400);
        break;
      }
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
    }
    await page.keyboard.press('Escape').catch(() => null);
    await page.waitForTimeout(400);
  }

  await pick(0, ['QA chủ trì', 'QA_chutri', 'chutri', 'admin']);
  await pick(1, ['QA Thành viên', 'QA_TV', 'Thành viên', 'TV']);

  await shot(page, '02-filled');
  report.formText = (await page.locator('.modal').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1000);

  // Lưu nháp / Hoàn thành
  const beforeSave = net.length;
  await page.locator('.modal button').filter({ hasText: /^\s*Hoàn thành\s*$/ }).click({ force: true });
  await page.waitForTimeout(4000);
  let still = (await page.locator('.modal').filter({ hasText: /phiếu biểu quyết/i }).count()) > 0;
  if (still && /không được bỏ trống/i.test(await page.locator('.modal').last().innerText().catch(() => ''))) {
    await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
    await page.waitForTimeout(3000);
  }
  await shot(page, '03-after-save');
  report.saveNet = net.slice(beforeSave).filter((x) => /survey|Survey/i.test(x.u));
  report.afterSaveText = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400);

  // list status
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, '04-list');
  report.list = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return {
      indep: rows.filter((t) => /Độc lập/i.test(t)),
      qa: rows.filter((t) => /QA-AUTOTEST-BP/i.test(t)),
    };
  });
  log('  list indep=' + JSON.stringify(report.list.indep));

  // --- Picker ---
  log('[2] picker');
  await seed.gotoMeetings(page);
  const mtg = `QA-AUTOTEST-BP-FIN-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /Phiếu lấy ý kiến/i.test((e.innerText || '').trim()) && (e.innerText || '').trim().length < 40);
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await shot(page, '05-edit-mtg');

  const beforePick = net.length;
  await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true }).catch(async () => {
    await page.locator('button', { hasText: /Chọn từ danh sách phiếu/i }).click({ force: true });
  });
  await page.waitForTimeout(6000);
  await shot(page, '06-picker');

  report.pickerNet = net.slice(beforePick);
  report.picker = await page.evaluate(() => {
    // tìm theo text tiêu đề, không phụ thuộc class
    const all = [...document.querySelectorAll('div, section, aside')];
    const dlg = all.find((e) => {
      const kids = e.children?.length || 0;
      const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
      return kids > 2 && kids < 80 && /^Chọn từ danh sách phiếu/i.test(t) && t.length < 3000;
    });
    // fallback modal headers
    const byTitle = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    const root = dlg || byTitle?.closest('.modal, .e-dialog, [role="dialog"], .e-sidebar') || byTitle?.parentElement?.parentElement;
    if (!root) return { found: false };
    const text = (root.innerText || '').replace(/\s+/g, ' ');
    const items = [...root.querySelectorAll('li, .e-row, .e-list-item, .e-card, label, .form-check')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 4 && t.length < 180 && !/^(Tìm kiếm|Xác nhận|Hủy)$/i.test(t));
    return {
      found: true,
      text: text.slice(0, 1500),
      items: items.slice(0, 40),
      hasQA: /QA-AUTOTEST-BP/i.test(text),
      empty: items.length === 0,
    };
  });

  // search
  await page.locator('text=Chọn từ danh sách phiếu').locator('..').locator('input').first().fill('QA-AUTOTEST').catch(() => null);
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    const dlg = root?.closest('.modal, .e-dialog, [role="dialog"]') || root?.parentElement?.parentElement;
    const inp = dlg?.querySelector('input');
    if (inp) {
      inp.value = 'QA-AUTOTEST';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(2500);
  await shot(page, '07-search');

  report.pickerAfterSearch = await page.evaluate(() => {
    const root = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    const dlg = root?.closest('.modal, .e-dialog, [role="dialog"]') || root?.parentElement?.parentElement;
    const text = ((dlg || document.body).innerText || '').replace(/\s+/g, ' ');
    return { hasQA: /QA-AUTOTEST-BP/i.test(text), text: text.slice(0, 800) };
  });

  log('  picker found=' + report.picker.found + ' empty=' + report.picker.empty + ' hasQA=' + report.picker.hasQA);
  log('  pickerNet count=' + report.pickerNet.length);
  const surveyCalls = report.pickerNet.filter((x) => /survey|Survey|vot/i.test(x.u));
  log('  survey-related=' + JSON.stringify(surveyCalls.map((x) => ({ t: x.t, s: x.s, m: x.m, u: x.u }))).slice(0, 800));

  report.verdict = {
    whyWhite:
      'Picker ≠ Phiếu của tôi (đã gắn UBND). Đã seed phiếu Độc lập. Nếu picker vẫn trống khi đã có Độc lập → filter status (chỉ Hoạt động?) hoặc bug API picker.',
    indepOnList: report.list.indep,
    pickerHasData: report.picker.found && !report.picker.empty,
    pickerHasQA: !!(report.picker.hasQA || report.pickerAfterSearch.hasQA),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Finish ballot + verify picker',
      '',
      report.verdict.whyWhite,
      '',
      `## List Độc lập`,
      JSON.stringify(report.list, null, 2),
      '',
      `## Picker found=${report.picker.found} empty=${report.picker.empty} hasQA=${report.picker.hasQA}`,
      `items: ${JSON.stringify(report.picker.items || []).slice(0, 500)}`,
      `text: ${(report.picker.text || '').slice(0, 400)}`,
      '',
      `## Network khi mở picker (${report.pickerNet.length})`,
      JSON.stringify(
        report.pickerNet.filter((x) => x.t === 'res').map((x) => ({ s: x.s, m: x.m, u: x.u, b: (x.b || '').slice(0, 120) })),
        null,
        2
      ).slice(0, 2500),
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerHasQA || report.verdict.pickerHasData ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
