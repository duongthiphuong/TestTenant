/**
 * Seed phiếu Độc lập bằng selector đúng form + verify picker.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-picker.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-picker-${STAMP}`);
const PREFIX = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}

async function createBallot(page, accounts) {
  const title = `${PREFIX}-doc-lap`;
  const net = [];
  page.on('response', async (res) => {
    if (!/\/api\//i.test(res.url())) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 1200);
    } catch (_) {}
    net.push({ status: res.status(), method: res.request().method(), url: res.url().slice(0, 260), body: b });
  });

  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await shot(page, '01-surveys');
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);
  await shot(page, '02-form');

  // --- Mẫu phiếu: click .e-ddl gần VotingId ---
  await page.locator('.modal .e-ddl.tsp-voting, .modal .e-ddl').first().click({ force: true });
  await page.waitForTimeout(1000);
  // popup có thể render ngoài modal
  const mau = await page.evaluate(() => {
    const opts = [...document.querySelectorAll('.e-popup-open li.e-list-item, .e-ddl.e-popup li.e-list-item, li.e-list-item')].filter(
      (e) => (e.innerText || '').trim() && (e.offsetParent !== null || e.getClientRects().length)
    );
    const prefer =
      opts.find((e) => /QA-AUTOTEST/i.test(e.innerText || '')) ||
      opts.find((e) => /Template|Tempalte|3\b/i.test(e.innerText || '')) ||
      opts[0];
    if (!prefer) return { count: opts.length, picked: null };
    prefer.dispatchEvent(new MouseEvent('click', { bubbles: true, view: window }));
    prefer.click();
    return { count: opts.length, picked: (prefer.innerText || '').trim().slice(0, 80) };
  });
  await page.waitForTimeout(600);
  log('  mau=' + JSON.stringify(mau));

  // --- Tiêu đề: #textbox_2 name=Content ---
  const titleInp = page.locator('.modal #textbox_2, .modal input[name="Content"]').first();
  await titleInp.click({ force: true });
  await titleInp.fill(title);
  await page.waitForTimeout(200);

  // --- Thời gian: click radio duration + set Hour/Minute via native (readonly UI) ---
  await page.locator('.modal input[name="deadlineType"][value="duration"]').click({ force: true }).catch(() => null);
  await page.locator('.modal').getByText(/Chọn thời gian biểu quyết/i).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const set = (name, val) => {
      const el = document.querySelector(`.modal input[name="${name}"]`);
      if (!el) return;
      el.readOnly = false;
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      d.set.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    set('Hour', '1');
    set('Minute', '0');
    // spin up nếu có
    document.querySelectorAll('.modal .e-spin-up').forEach((b, i) => {
      if (i === 0) b.click();
    });
  });

  // Thử Lưu nháp trước (chỉ mẫu + tiêu đề) — Bản nháp Độc lập có thể vào picker
  await shot(page, '03-before-people');
  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(3500);
  await shot(page, '03b-after-draft-try');

  let stillOpen = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0;
  let dh = null;
  let vt = null;

  if (stillOpen) {
    // --- Người điều hành / voter: click wrapper rồi keyboard (search input thường ẩn) ---
    async function pickMulti(nth, user) {
      const wrappers = page.locator('.modal .e-multiselect.e-multi-select-wrapper');
      await wrappers.nth(nth).click({ force: true });
      await page.waitForTimeout(700);
      await page.keyboard.type(user, { delay: 30 });
      await page.waitForTimeout(1500);
      const hit = await page.evaluate((u) => {
        const items = [
          ...document.querySelectorAll(
            '.e-popup-open li.e-list-item, .e-popup li.e-list-item, .e-multi-select-list-wrapper li, li.e-list-item'
          ),
        ];
        const it = items.find((e) => (e.innerText || '').includes(u));
        if (!it) return { hit: null, shown: items.slice(0, 5).map((e) => (e.innerText || '').trim().slice(0, 40)) };
        it.click();
        return { hit: (it.innerText || '').trim().slice(0, 80), shown: [] };
      }, user);
      if (!hit.hit) {
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape').catch(() => null);
      await page.waitForTimeout(300);
      return hit;
    }

    dh = await pickMulti(0, accounts.chu_tri.user);
    log('  dieuHanh=' + JSON.stringify(dh));
    vt = await pickMulti(1, accounts.thanh_vien.user);
    log('  voter=' + JSON.stringify(vt));
    await shot(page, '03-filled');

    await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
    await page.waitForTimeout(3500);
    await shot(page, '04-draft');
    stillOpen = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0;
    if (stillOpen) {
      await page.locator('.modal button').filter({ hasText: /^\s*Hoàn thành\s*$/ }).click({ force: true }).catch(() => null);
      await page.waitForTimeout(3500);
      await shot(page, '04b-done');
    }
  }

  const filled = await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop();
    return {
      title: document.querySelector('.modal #textbox_2, .modal input[name="Content"]')?.value || '',
      voting: document.querySelector('.modal select[name="VotingId"]')?.value || '',
      hour: document.querySelector('.modal input[name="Hour"]')?.value || '',
      modalStill: !!root && /phiếu/i.test(root.innerText || ''),
      text: (root?.innerText || document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 900),
    };
  });
  log('  filled=' + JSON.stringify(filled).slice(0, 280));

  // list verify
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, '05-list');
  const row = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return {
      hit: rows.find((t) => t.includes(prefix)) || null,
      independent: rows.filter((t) => /Độc lập/i.test(t) || (!/Phiên họp:/i.test(t) && /QA-AUTOTEST/i.test(t))),
      sample: rows.slice(0, 10).map((t) => t.slice(0, 120)),
    };
  }, PREFIX);

  return { title, mau, dh, vt, filled, row, net: net.filter((a) => /survey|Survey|vot|Voting|ballot/i.test(a.url)).slice(-20) };
}

async function openPicker(page) {
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2800);
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = 99999;
  });

  const net = [];
  page.on('response', async (res) => {
    if (!/\/api\//i.test(res.url())) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 1500);
    } catch (_) {}
    net.push({ status: res.status(), method: res.request().method(), url: res.url().slice(0, 280), body: b });
  });

  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button, a')].find((e) => /Chọn từ danh sách phiếu/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(5000);
  await shot(page, '07-picker');

  // search
  await page.evaluate((prefix) => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog')].find((e) =>
      /Chọn từ danh sách phiếu/i.test(e.querySelector('.modal-title, .e-dlg-header')?.innerText || '')
    );
    const inp = dlg?.querySelector('input');
    if (inp) {
      inp.focus();
      inp.value = prefix;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, PREFIX);
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(2500);
  await shot(page, '08-search');

  const side = await page.evaluate((prefix) => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog')].find((e) =>
      /Chọn từ danh sách phiếu/i.test(e.querySelector('.modal-title, .e-dlg-header')?.innerText || '')
    );
    if (!dlg) return { found: false };
    const text = (dlg.innerText || '').replace(/\s+/g, ' ');
    const items = [...dlg.querySelectorAll('.e-row, .e-list-item, .e-card, label, li, .form-check')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 2 && t.length < 200 && !/^(Xác nhận|Hủy|Tìm kiếm)$/i.test(t));
    return { found: true, text: text.slice(0, 1200), items: items.slice(0, 40), hasPrefix: text.includes(prefix), empty: items.length === 0 };
  }, PREFIX);

  return { mtg, side, apis: net.slice(-25) };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX, account: 'admin_A' } };

  await seed.login(page, accounts.admin_A);
  log('[1] create');
  report.ballot = await createBallot(page, accounts);
  log('  hit=' + !!report.ballot.row.hit + ' indep=' + report.ballot.row.independent.length);

  log('[2] picker');
  report.picker = await openPicker(page);
  log('  hasPrefix=' + report.picker.side.hasPrefix + ' empty=' + report.picker.side.empty + ' items=' + (report.picker.side.items || []).length);

  report.verdict = {
    whyWhite:
      'Picker chỉ lấy phiếu khả dụng (chưa gắn phiên/Độc lập). «Phiếu của tôi» toàn phiếu đã gắn UBND nên không hiện.',
    seedOk: !!report.ballot.row.hit,
    pickerHasSeed: !!report.picker.side.hasPrefix,
    pickerHasAny: !!(report.picker.side.found && !report.picker.side.empty),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed ballot picker',
      `- \`${PREFIX}\``,
      '',
      '## Vì sao trắng',
      report.verdict.whyWhite,
      '',
      '## Seed',
      `- hit: **${!!report.ballot.row.hit}** → ${report.ballot.row.hit}`,
      `- independent: ${JSON.stringify(report.ballot.row.independent).slice(0, 400)}`,
      `- sample list: ${JSON.stringify(report.ballot.row.sample).slice(0, 400)}`,
      `- APIs: ${JSON.stringify(report.ballot.net).slice(0, 700)}`,
      '',
      '## Picker',
      `- hasPrefix: **${report.picker.side.hasPrefix}** empty=${report.picker.side.empty}`,
      `- items: ${JSON.stringify(report.picker.side.items || []).slice(0, 500)}`,
      `- apis: ${JSON.stringify(report.picker.apis).slice(0, 900)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerHasSeed || report.verdict.seedOk ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
