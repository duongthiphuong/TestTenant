/**
 * Tạo phiếu Độc lập qua API (bắt schema từ network) hoặc UI với sync + display name.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-via-api.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-api-${STAMP}`);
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
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const net = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/\/api\//i.test(u)) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 2000);
    } catch (_) {}
    net.push({ status: res.status(), method: res.request().method(), url: u, body: b, req: res.request().postData()?.slice(0, 800) });
  });

  await seed.login(page, accounts.admin_A);

  // 1) Load surveys + votings để bắt API list
  await page.goto(BASE + '/surveys', { waitUntil: 'networkidle', timeout: 90000 }).catch(() =>
    page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' })
  );
  await page.waitForTimeout(2000);
  await page.goto(BASE + '/votings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const listApis = net.filter((a) => /survey|Survey|voting|Voting/i.test(a.url));
  fs.writeFileSync(path.join(OUT, 'apis-list.json'), JSON.stringify(listApis, null, 2));
  log('list apis=' + listApis.length);

  // 2) Mở form Thêm mới, fill title+mau, BẬT sync, pick người bằng display name
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2500);

  // mẫu
  await page.locator('.modal .e-ddl.tsp-voting, .modal .e-ddl').first().click({ force: true });
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    const opts = [...document.querySelectorAll('li.e-list-item')].filter((e) => (e.innerText || '').trim());
    const p = opts.find((e) => /QA-AUTOTEST/i.test(e.innerText || '')) || opts.find((e) => /Template/i.test(e.innerText || '')) || opts[0];
    if (p) p.click();
  });
  await page.waitForTimeout(400);

  // title
  await page.locator('.modal #textbox_2').fill(`${PREFIX}-doc-lap`);

  // duration
  await page.locator('.modal input[name="deadlineType"][value="duration"]').click({ force: true }).catch(() => null);
  await page.evaluate(() => {
    for (const name of ['Hour', 'Minute']) {
      const el = document.querySelector(`.modal input[name="${name}"]`);
      if (!el) continue;
      el.readOnly = false;
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      d.set.call(el, name === 'Hour' ? '1' : '0');
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  // Bật sync — có thể bỏ bắt buộc người?
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('.modal *')].find((e) => /Tự động đồng bộ từ nơi sử dụng/i.test(e.innerText || ''));
    const sw = lab?.closest('div')?.querySelector('input[type="checkbox"]');
    if (sw && !sw.checked) sw.click();
  });

  // Pick người: click multiselect → đợi popup → gõ tên hiển thị
  async function pick(nth, hints) {
    await page.locator('.modal .e-multiselect.e-multi-select-wrapper').nth(nth).click({ force: true });
    await page.waitForTimeout(800);
    for (const hint of hints) {
      // tìm search visible trong popup
      const search = page.locator('.e-popup-open input, .e-multi-select-list-wrapper input, input[placeholder*="Tìm kiếm"]:visible').first();
      if (await search.isVisible().catch(() => false)) {
        await search.fill('');
        await search.type(hint, { delay: 40 });
      } else {
        await page.keyboard.type(hint, { delay: 40 });
      }
      await page.waitForTimeout(1400);
      await shot(page, `pick-${nth}-${hint}`);
      const hit = await page.evaluate((h) => {
        const items = [...document.querySelectorAll('.e-popup-open li, .e-popup li.e-list-item, li.e-list-item')];
        const it = items.find((e) => new RegExp(h, 'i').test(e.innerText || ''));
        if (!it) return { ok: false, n: items.length, sample: items.slice(0, 6).map((e) => (e.innerText || '').trim().slice(0, 50)) };
        it.click();
        return { ok: true, text: (it.innerText || '').trim().slice(0, 60) };
      }, hint);
      log(`  pick[${nth}] hint=${hint} → ${JSON.stringify(hit)}`);
      if (hit.ok) {
        await page.waitForTimeout(400);
        await page.keyboard.press('Escape').catch(() => null);
        return hit;
      }
      // clear search for next hint
      await page.keyboard.press('Control+A').catch(() => null);
      await page.keyboard.press('Backspace').catch(() => null);
    }
    await page.keyboard.press('Escape').catch(() => null);
    return { ok: false };
  }

  const dh = await pick(0, ['QA chủ trì', 'chutri', 'QA_chutri', 'admin']);
  const vt = await pick(1, ['QA Thành viên', 'QA_TV', 'Thành viên', 'QA_TV']);

  await shot(page, 'filled');

  // Capture POST on save
  const before = net.length;
  await page.locator('.modal button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).click({ force: true });
  await page.waitForTimeout(4000);
  let open = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu/i }).count()) > 0;
  if (open) {
    await page.locator('.modal button').filter({ hasText: /^\s*Hoàn thành\s*$/ }).click({ force: true });
    await page.waitForTimeout(4000);
  }
  await shot(page, 'after-save');
  const saveApis = net.slice(before).filter((a) => a.method !== 'GET' || /survey/i.test(a.url));
  fs.writeFileSync(path.join(OUT, 'apis-save.json'), JSON.stringify(saveApis, null, 2));

  // Verify list
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, 'list');
  const row = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return { hit: rows.find((t) => t.includes(prefix)) || null, sample: rows.slice(0, 8).map((t) => t.slice(0, 140)) };
  }, PREFIX);
  log('row=' + JSON.stringify(row.hit));

  // If still no row — thử API create từ cookie + VotingId đã biết
  let apiCreate = null;
  if (!row.hit) {
    const votingId =
      listApis.map((a) => a.body).join(' ').match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0] ||
      '3a23c045-c794-abf5-bae8-9f5a912a4f57';

    // tìm endpoint candidate
    const candidates = [
      ...new Set(
        listApis
          .map((a) => a.url.split('?')[0])
          .filter((u) => /survey|Survey/i.test(u))
          .map((u) => u.replace(/\/[^/]+$/, '')) // parent
      ),
    ];
    // also common ABP
    const endpoints = [
      `${BASE}/api/app/survey`,
      `${BASE}/api/app/surveys`,
      `${BASE}/api/services/app/Survey/Create`,
      `${BASE}/api/Survey`,
      ...candidates,
    ];

    // get user ids from identity API if any
    await page.goto(BASE + '/Identity/Users', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(1500);

    for (const ep of endpoints) {
      const result = await page.evaluate(
        async ({ ep, title, votingId }) => {
          try {
            const res = await fetch(ep, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', RequestVerificationToken: document.querySelector('input[name="__RequestVerificationToken"]')?.value || '' },
              credentials: 'include',
              body: JSON.stringify({
                content: title,
                title,
                votingId,
                VotingId: votingId,
                hour: 1,
                Hour: 1,
                minute: 0,
                Minute: 0,
                deadlineType: 'duration',
                isStatisticReview: false,
                isSyncParticipant: false,
                status: 0,
              }),
            });
            const text = await res.text();
            return { ep, status: res.status, text: text.slice(0, 500) };
          } catch (e) {
            return { ep, error: String(e) };
          }
        },
        { ep, title: `${PREFIX}-api`, votingId }
      );
      log('api try ' + JSON.stringify(result).slice(0, 200));
      apiCreate = apiCreate || [];
      apiCreate.push(result);
      if (result.status >= 200 && result.status < 300) break;
    }
  }

  // Picker verify
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2800);
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = 99999;
  });
  const beforePick = net.length;
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button,a')].find((e) => /Chọn từ danh sách phiếu/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(5000);
  await shot(page, 'picker');
  const pickApis = net.slice(beforePick);
  fs.writeFileSync(path.join(OUT, 'apis-picker.json'), JSON.stringify(pickApis, null, 2));

  const side = await page.evaluate((prefix) => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog')].find((e) =>
      /Chọn từ danh sách phiếu/i.test(e.querySelector('.modal-title,.e-dlg-header')?.innerText || '')
    );
    if (!dlg) return { found: false };
    const text = (dlg.innerText || '').replace(/\s+/g, ' ');
    const items = [...dlg.querySelectorAll('*')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 5 && t.length < 120 && /phiếu|biểu quyết|QA-AUTOTEST|Khảo sát/i.test(t));
    return { found: true, text: text.slice(0, 1000), hasPrefix: text.includes(prefix), items: items.slice(0, 20) };
  }, PREFIX);

  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX },
    dh,
    vt,
    row,
    apiCreate,
    side,
    pickApiUrls: pickApis.map((a) => ({ status: a.status, method: a.method, url: a.url.slice(0, 200) })),
    listApiUrls: listApis.map((a) => ({ status: a.status, method: a.method, url: a.url.slice(0, 200) })),
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  process.exit(row.hit || side.hasPrefix ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
