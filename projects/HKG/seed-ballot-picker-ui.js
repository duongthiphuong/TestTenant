/**
 * Tạo phiếu Độc lập đủ field (UI) → verify picker có dòng.
 * Dùng display name «QA chủ trì» / «QA Thành viên»; click checkbox trong popup.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-picker-ui.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-ui-${STAMP}`);
const PREFIX = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}

async function pickPerson(page, nth, hint) {
  await page.locator('.modal .e-multiselect.e-multi-select-wrapper').nth(nth).click({ force: true });
  await page.waitForTimeout(900);
  const search = page.locator('.e-popup-open input:visible, .e-popup input:visible').first();
  if (await search.count()) {
    await search.fill('');
    await search.type(hint, { delay: 40 });
  } else {
    await page.keyboard.type(hint, { delay: 40 });
  }
  await page.waitForTimeout(1600);
  // click checkbox trong item khớp hint
  const hit = await page.evaluate((h) => {
    const items = [...document.querySelectorAll('.e-popup-open li.e-list-item, .e-popup li.e-list-item, li.e-list-item')];
    const it = items.find((e) => new RegExp(h, 'i').test(e.innerText || ''));
    if (!it) return { ok: false, n: items.length, sample: items.slice(0, 5).map((e) => (e.innerText || '').trim().slice(0, 50)) };
    const cb = it.querySelector('input[type="checkbox"], .e-check, .e-frame');
    if (cb) cb.click();
    else it.click();
    return { ok: true, text: (it.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) };
  }, hint);
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(400);
  return hit;
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX } };
  const net = [];
  page.on('response', async (res) => {
    if (res.request().resourceType() !== 'xhr' && res.request().resourceType() !== 'fetch') return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 800);
    } catch (_) {}
    net.push({ s: res.status(), m: res.request().method(), u: res.url().slice(0, 260), b });
  });

  await seed.login(page, accounts.admin_A);

  log('[1] Thêm mới phiếu');
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);

  // mẫu
  await page.locator('.modal .e-ddl').first().click({ force: true });
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    const opts = [...document.querySelectorAll('li.e-list-item')].filter((e) => (e.innerText || '').trim());
    const p = opts.find((e) => /QA-AUTOTEST/i.test(e.innerText || '')) || opts.find((e) => /Template/i.test(e.innerText || '')) || opts[0];
    if (p) p.click();
  });
  await page.waitForTimeout(500);

  // tiêu đề
  await page.locator('.modal #textbox_2').click({ force: true });
  await page.locator('.modal #textbox_2').fill(`${PREFIX}-ready`);

  // thời gian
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
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  report.dh = await pickPerson(page, 0, 'QA chủ trì');
  log('  dh=' + JSON.stringify(report.dh));
  report.vt = await pickPerson(page, 1, 'QA Thành viên');
  log('  vt=' + JSON.stringify(report.vt));

  await shot(page, '01-filled');
  report.chips = await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop();
    return {
      chips: [...root.querySelectorAll('.e-chips, .e-chip-info, .e-multiselect .e-chip')].map((e) => (e.innerText || '').trim()),
      text: (root.innerText || '').replace(/\s+/g, ' ').slice(0, 700),
      mau: document.querySelector('.modal .e-ddl input')?.value || document.querySelector('.modal select[name="VotingId"]')?.value,
      title: document.querySelector('.modal #textbox_2')?.value,
    };
  });
  log('  chips=' + JSON.stringify(report.chips.chips) + ' mau=' + report.chips.mau);

  const before = net.length;
  await page.locator('.modal button').filter({ hasText: /^\s*Hoàn thành\s*$/ }).click({ force: true });
  await page.waitForTimeout(4000);
  await shot(page, '02-after');
  let modalLeft = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0;
  if (modalLeft) {
    await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
    await page.waitForTimeout(3000);
    await shot(page, '02b-draft');
    modalLeft = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0;
  }
  report.saved = !modalLeft;
  report.saveNet = net.slice(before).filter((x) => /survey|Survey/i.test(x.u));
  log('  saved=' + report.saved + ' saveNet=' + report.saveNet.length);

  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, '03-list');
  report.list = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return {
      hit: rows.find((t) => t.includes(prefix)) || null,
      indep: rows.filter((t) => /Độc lập/i.test(t)),
    };
  }, PREFIX);
  log('  hit=' + report.list.hit);

  // --- picker ---
  log('[2] picker');
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  const beforeEdit = net.length;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(4000);
  report.editNet = net.slice(beforeEdit).filter((x) => /survey|Survey|vot|available|usable|pick/i.test(x.u));
  log('  editNet survey-ish=' + report.editNet.length);

  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await shot(page, '04-edit');

  const beforePick = net.length;
  await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true });
  await page.waitForTimeout(6000);
  await shot(page, '05-picker');
  report.pickNet = net.slice(beforePick);

  // search
  await page.evaluate((prefix) => {
    const title = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    let root = title;
    for (let i = 0; i < 6 && root; i++) root = root.parentElement;
    const inp = root?.querySelector('input') || title?.parentElement?.querySelector('input');
    if (inp) {
      inp.focus();
      inp.value = prefix;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, PREFIX);
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(2500);
  await shot(page, '06-search');

  report.picker = await page.evaluate((prefix) => {
    const title = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    let root = title;
    for (let i = 0; i < 8 && root; i++) {
      if (root.querySelector && root.querySelector('button') && /Xác nhận/i.test(root.innerText || '')) break;
      root = root.parentElement;
    }
    const text = ((root || document.body).innerText || '').replace(/\s+/g, ' ');
    const items = [...(root || document).querySelectorAll('li, .e-row, .e-list-item, .e-card, label')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 5 && t.length < 160 && !/Xác nhận|Hủy|Tìm kiếm|Chọn từ danh sách/i.test(t));
    return {
      found: !!title,
      text: text.slice(0, 1200),
      items: items.slice(0, 30),
      hasPrefix: text.includes(prefix),
      empty: items.length === 0,
    };
  }, PREFIX);

  log('  picker hasPrefix=' + report.picker.hasPrefix + ' empty=' + report.picker.empty + ' items=' + report.picker.items.length);
  log('  pickNet=' + report.pickNet.length + ' sample=' + JSON.stringify(report.pickNet.slice(0, 8).map((x) => x.u)).slice(0, 400));

  report.verdict = {
    whyWhite: 'Picker ≠ Phiếu của tôi (đã gắn UBND). Cần phiếu Độc lập/khả dụng.',
    seedOk: !!report.list.hit,
    pickerOk: !!report.picker.hasPrefix || (report.picker.found && !report.picker.empty),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed phiếu UI + picker',
      `- \`${PREFIX}\``,
      '',
      '## Seed',
      `- saved=${report.saved} hit=${report.list.hit}`,
      `- indep=${JSON.stringify(report.list.indep)}`,
      `- chips=${JSON.stringify(report.chips.chips)}`,
      `- saveNet=${JSON.stringify(report.saveNet).slice(0, 500)}`,
      '',
      '## Picker',
      `- hasPrefix=**${report.picker.hasPrefix}** empty=${report.picker.empty}`,
      `- items=${JSON.stringify(report.picker.items).slice(0, 500)}`,
      `- editNet=${JSON.stringify(report.editNet.map((x) => x.u)).slice(0, 500)}`,
      `- pickNet=${JSON.stringify(report.pickNet.map((x) => ({ s: x.s, m: x.m, u: x.u }))).slice(0, 800)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerOk || report.verdict.seedOk ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
