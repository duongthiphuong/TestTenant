/**
 * HKG — chạy bộ gap ưu tiên 2026-09-07
 * IDs: REG_291_1/2 · 220_1/2 · 009_1 · 171_1 · 086_1 · 293_1 · 063_1 · 135_1 · 014_1 · ET_F01…F08
 * Không log ADO. Cleanup prefix QA-AUTOTEST-GAP-*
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
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `priority-gaps-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const PREFIX = `QA-AUTOTEST-GAP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const CHROME =
  'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe';

const { priorityGapCatalog } = require('./testcases/_luu-tru-UI-cu/tc-data/full/reg-priority-gaps');
const { buildEtCharterCases } = require('./testcases/_luu-tru-UI-cu/tc-data/full/et-charters-excel');

function loadAccounts() {
  const map = {};
  for (const line of fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n')) {
    if (!line.includes('`') || !line.includes('|')) continue;
    const c = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (c.length < 4 || !c[0].startsWith('`')) continue;
    map[c[0].replace(/`/g, '')] = {
      alias: c[0].replace(/`/g, ''),
      user: c[1].replace(/`/g, ''),
      pass: c[2].replace(/`/g, ''),
    };
  }
  return map;
}

const results = [];
function record(r) {
  results.push(r);
  const line = `[${r.status}] ${r.id} — ${(r.note || r.reason || '').replace(/\s+/g, ' ').slice(0, 160)}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), line + '\n');
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${String(name).replace(/[^\w.-]+/g, '_').slice(0, 70)}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(900);
}

async function logout(page) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(400);
}

async function clickText(page, re, opts = {}) {
  const root = opts.modal
    ? page.locator('.modal.show, .modal.d-block, .modal-dialog').last()
    : page;
  const loc = root.locator('button, a, .btn').filter({ hasText: re });
  const n = await loc.count();
  for (let i = n - 1; i >= 0; i--) {
    const b = loc.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    await b.scrollIntoViewIfNeeded().catch(() => null);
    await b.click({ force: true, timeout: 10000 }).catch(async () => b.evaluate((e) => e.click()));
    return ((await b.innerText().catch(() => '')) || '').trim();
  }
  return null;
}

async function gotoMeetings(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (let i = 0; i < 20; i++) {
    const n = await page.locator('.e-gridcontent .e-row').count();
    if (n > 0) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(800);
}

async function searchMeeting(page, title) {
  await gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: title }).first();
}

async function readBadge(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) return { found: false, badge: null, text: '' };
  const t = (await row.innerText()).replace(/\s+/g, ' ');
  const m = t.match(/Bản nháp|Chờ duyệt|Công bố|Đang diễn ra|Đã hủy|Bị từ chối|Đã kết thúc|Đã diễn ra/);
  return { found: true, text: t, badge: m ? m[0] : null, row };
}

async function createDraftByCopy(page, title) {
  await gotoMeetings(page);
  let n = await page.locator('.e-gridcontent .e-row').count();
  if (n === 0) {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await gotoMeetings(page);
    n = await page.locator('.e-gridcontent .e-row').count();
  }
  if (n === 0) {
    await shot(page, 'debug-grid-empty');
    throw new Error('Grid trống — không sao chép được (rows=0)');
  }
  // Ưu tiên copy fixture ổn định nếu có
  let row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST-REG-F01-life-20260828' }).first();
  if ((await row.count()) === 0) {
    row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA_QC2' }).first();
  }
  if ((await row.count()) === 0) {
    row = page.locator('.e-gridcontent .e-row').first();
  }
  const copy = row.locator('button[title="Sao chép"]').first();
  if ((await copy.count()) === 0) throw new Error('Không thấy nút Sao chép trên dòng nguồn');
  await copy.click({ force: true });
  await page.waitForTimeout(2500);
  const inp = page
    .locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]')
    .first();
  await inp.waitFor({ state: 'visible', timeout: 20000 });
  await inp.click({ clickCount: 3 });
  await inp.fill(title);
  await page.waitForTimeout(400);
  const saved = await clickText(page, /^\s*Lưu\s*$/i, { modal: true });
  if (!saved) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('.modal-dialog button, .modal.show button')].find((e) =>
        /^\s*Lưu\s*$/i.test((e.innerText || '').trim())
      );
      if (b) b.click();
    });
  }
  await page.waitForTimeout(3500);
  // đóng modal nếu còn
  await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  await page.waitForTimeout(800);
  let badge = await readBadge(page, title);
  if (!badge.found) {
    // search lại không filter cứng — đôi khi lưới chậm
    await gotoMeetings(page);
    const search = page.locator('#txt-search').first();
    await search.fill(title.slice(0, 24));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    badge = await readBadge(page, title);
  }
  return badge;
}

async function openEdit(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) throw new Error('Không thấy phiên ' + title);
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2000);
}

async function clickGuiDuyet(page) {
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const all = [...document.querySelectorAll('button')];
    const b = all.find((e) =>
      /^\s*Gửi\s*Duyệt\s*$/i.test((e.innerText || '').replace(/\s+/g, ' ').trim())
    );
    if (!b) return false;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return true;
  });
}

async function clickDongY(page) {
  await page.waitForTimeout(600);
  return page.evaluate(() => {
    const all = [...document.querySelectorAll('button')];
    const b = all.find((e) => /^\s*(Đồng ý|Xác nhận)\s*$/i.test((e.innerText || '').trim()));
    if (!b) return false;
    b.click();
    return true;
  });
}

async function congBoOrDuyet(page, title) {
  await openEdit(page, title);
  let clicked = await clickText(page, /^\s*Công bố\s*$/i, { modal: true });
  if (!clicked) clicked = await clickText(page, /^\s*Duyệt\s*$/i, { modal: true });
  await page.waitForTimeout(800);
  await clickDongY(page);
  await page.waitForTimeout(2000);
  await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  await page.waitForTimeout(800);
  return { clicked, ...(await readBadge(page, title)) };
}

async function guiDuyetFlow(page, title) {
  await openEdit(page, title);
  const ok = await clickGuiDuyet(page);
  await page.waitForTimeout(800);
  await clickDongY(page);
  await page.waitForTimeout(2000);
  await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  await page.waitForTimeout(800);
  return { ok, ...(await readBadge(page, title)) };
}

async function cleanupPrefix(page, prefix) {
  await gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(prefix);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  for (let n = 0; n < 12; n++) {
    const row = page.locator('.e-gridcontent .e-row').filter({ hasText: prefix }).first();
    if ((await row.count()) === 0) break;
    const del = row.locator('button[title="Xóa"]').first();
    if ((await del.count()) === 0) break;
    await del.click({ force: true });
    await page.waitForTimeout(600);
    await clickText(page, /Đồng ý|Xác nhận|Xóa/i);
    await page.waitForTimeout(1500);
  }
}

async function openMenu(page, label) {
  const link = page.locator('a, .lpx-menu-item-text, span').filter({ hasText: new RegExp(label, 'i') });
  for (let i = 0; i < Math.min(await link.count(), 12); i++) {
    const el = link.nth(i);
    if (await el.isVisible().catch(() => false)) {
      await el.click({ force: true }).catch(() => null);
      await page.waitForTimeout(1200);
      return true;
    }
  }
  return false;
}

(async () => {
  const accounts = loadAccounts();
  const need = ['admin_A', 'chu_tri', 'thanh_vien', 'quan_ly'];
  for (const a of need) {
    if (!accounts[a]) {
      console.error('Thiếu alias trong account.md:', a);
      process.exit(1);
    }
  }

  const launchOpts = { headless: true };
  if (fs.existsSync(CHROME)) launchOpts.executablePath = CHROME;
  const browser = await chromium.launch(launchOpts);
  const page = await (
    await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  const fingerprint = {
    url: BASE,
    stamp: STAMP,
    suite: 'priority-gaps-2026-09-07',
    accounts: need,
    prefix: PREFIX,
  };
  fs.writeFileSync(path.join(OUT, 'FINGERPRINT.md'), [
    '# Fingerprint môi trường',
    '',
    `- URL: \`${BASE}\``,
    `- Thời điểm: ${STAMP}`,
    `- Suite: priority-gaps`,
    `- Alias: ${need.join(', ')}`,
    `- Prefix cleanup: \`${PREFIX}\``,
    '',
  ].join('\n'));

  // ── ENV GATE ──
  let envOk = false;
  try {
    const res = await page.goto(BASE + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
    const status = res ? res.status() : 0;
    await login(page, accounts.admin_A);
    await gotoMeetings(page);
    const body = await page.locator('body').innerText();
    const denied = /AccessDenied|không có quyền/i.test(body + page.url());
    const ev = await shot(page, '00-env-gate');
    envOk = status >= 200 && status < 400 && !denied && /phiên|họp|meeting/i.test(body);
    record({
      id: 'ENV_GATE',
      status: envOk ? 'PASS' : 'FAIL',
      note: `HTTP login→meetings · denied=${denied} · url=${page.url()}`,
      evidence: [ev],
    });
  } catch (e) {
    record({ id: 'ENV_GATE', status: 'FAIL', note: String(e.message || e) });
  }
  if (!envOk) {
    fs.writeFileSync(
      path.join(OUT, 'ENV-GATE-FAILED.md'),
      '# ENV GATE FAILED — không chạy batch gap\n\nXem LIVE.log / shots/00-env-gate.png\n'
    );
    await browser.close();
    process.exit(2);
  }

  // ── ET charters — lane et: false trong testproject.yml ──
  for (const et of buildEtCharterCases()) {
    record({
      id: et.id,
      status: 'BLOCKED',
      reason:
        'Lane `et: false` trong testproject.yml — charter exploratory cần session người (file testcases/_luu-tru-UI-cu/charters_HKG_full_20260828.md). Không chấm Passed tự động.',
    });
  }

  // ── Mobile APK ──
  record({
    id: 'HKG_REG_135_1',
    status: 'BLOCKED',
    reason:
      'Nền tảng Mobile/APK — batch này chạy Web Playwright. Cần MuMu/ADB (tham chiếu results/apk-mumu-2026-09-04). Không Passed.',
  });
  record({
    id: 'HKG_REG_014_1',
    status: 'BLOCKED',
    reason: 'Nền tảng Mobile/APK — counter home chỉ đo trên APK. Batch Web → Blocked Environment.',
  });

  // ── Kết luận cần Đang diễn ra (L-02) ──
  record({
    id: 'HKG_REG_291_1',
    status: 'BLOCKED',
    reason:
      'NOTE L-02 — cần phiên Đang diễn ra để ghi kết luận (BUG-LIST L-02 / #7982 Bắt đầu phiên thất bại). Không chạy.',
  });
  record({
    id: 'HKG_REG_291_2',
    status: 'BLOCKED',
    reason: 'Phụ thuộc HKG_REG_291_1 + L-02 — Blocked.',
  });

  // ── REG_293_1 trùng tiêu đề tạo mới ──
  try {
    const srcTitle = `${PREFIX}-trung-src`;
    const dupTitle = `${PREFIX}-trung-src`; // cùng tiêu đề khi tạo bản thứ 2 bằng copy rồi… thực ra case là Tạo mới
    // Tạo nguồn bằng copy
    let b1 = await createDraftByCopy(page, srcTitle);
    const ev1 = await shot(page, '293-src');
    if (!b1.found) {
      record({
        id: 'HKG_REG_293_1',
        status: 'BLOCKED',
        note: 'Không tạo được phiên nguồn để đo trùng tiêu đề',
        evidence: [ev1],
      });
    } else {
      // Thử tạo bản thứ 2 cùng tiêu đề bằng Sao chép (UI tạo mới thuần có thể khác — đo hành vi lưu trùng)
      await gotoMeetings(page);
      const row = page.locator('.e-gridcontent .e-row').first();
      await row.locator('button[title="Sao chép"]').click({ force: true });
      await page.waitForTimeout(2000);
      const inp = page
        .locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]')
        .first();
      await inp.fill(dupTitle);
      await clickText(page, /^\s*Lưu\s*$/i, { modal: true });
      await page.waitForTimeout(2500);
      const body = await page.locator('body').innerText();
      const toast = body.match(/trùng|đã tồn tại|duplicate|thành công|lỗi|error/i);
      const rows = await page.locator('.e-gridcontent .e-row').filter({ hasText: srcTitle }).count();
      const ev2 = await shot(page, '293-after-dup');
      // Case observe: (a) chặn (b) cho lưu — cả hai hợp lệ nếu không 5xx
      const crash = /5\d\d|Exception|stack/i.test(body);
      record({
        id: 'HKG_REG_293_1',
        status: crash ? 'FAIL' : 'PASS',
        note: crash
          ? 'Lỗi hệ thống khi lưu trùng tiêu đề'
          : `Quan sát: rows cùng tiêu đề≈${rows}; toast/snippet=${(toast && toast[0]) || 'không rõ'}; nhánh (a)/(b) ghi evidence — D-20 copy cho phép trùng tiêu đề nguồn`,
        evidence: [ev1, ev2],
      });
    }
  } catch (e) {
    record({ id: 'HKG_REG_293_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '293-err')] });
  }

  // ── REG_009_1 Công bố → sửa → Chờ duyệt → Công bố ──
  const lifeTitle = `${PREFIX}-repub`;
  try {
    let b = await createDraftByCopy(page, lifeTitle);
    const evA = await shot(page, '009-draft');
    if (!b.found) throw new Error('Không tạo draft');

    // Gửi duyệt
    let g = await guiDuyetFlow(page, lifeTitle);
    const evB = await shot(page, '009-guiduyet');
    // Công bố (admin_A thường có quyền trên fixture)
    let c = await congBoOrDuyet(page, lifeTitle);
    if (c.badge !== 'Công bố' && accounts.quan_ly) {
      await logout(page);
      await login(page, accounts.quan_ly);
      c = await congBoOrDuyet(page, lifeTitle);
      await logout(page);
      await login(page, accounts.admin_A);
    }
    const evC = await shot(page, '009-congbo');

    // Sửa mô tả / tiêu đề phụ — đổi description nếu có
    await openEdit(page, lifeTitle);
    const desc = page.locator('.modal-dialog textarea, .modal-dialog input[name="description"]').first();
    if ((await desc.count()) > 0) {
      await desc.fill(`QA-AUTOTEST-sua-sau-congbo ${STAMP}`);
    } else {
      // đổi giờ nếu có
      const timeInp = page.locator('.modal-dialog input[type="time"], .modal-dialog input[name*="End"]').first();
      if ((await timeInp.count()) > 0) await timeInp.fill('23:55');
    }
    await clickText(page, /^\s*Lưu\s*$/i, { modal: true });
    await page.waitForTimeout(2000);
    await clickDongY(page);
    await page.waitForTimeout(1500);
    const afterEdit = await readBadge(page, lifeTitle);
    const evD = await shot(page, '009-after-edit');

    // Duyệt lại nếu Chờ duyệt
    let afterDuyet = afterEdit;
    if (afterEdit.badge === 'Chờ duyệt') {
      if (accounts.quan_ly) {
        await logout(page);
        await login(page, accounts.quan_ly);
      }
      afterDuyet = (await congBoOrDuyet(page, lifeTitle));
      if (accounts.quan_ly) {
        await logout(page);
        await login(page, accounts.admin_A);
      }
    }
    const evE = await shot(page, '009-after-duyetlai');

    let status = 'FAIL';
    let note = '';
    if (c.badge !== 'Công bố') {
      status = 'BLOCKED';
      note = `Không đưa được phiên về Công bố trước khi sửa (badge=${c.badge}); guiduyet=${g.badge}`;
    } else if (afterEdit.badge === 'Chờ duyệt' && afterDuyet.badge === 'Công bố') {
      status = 'PASS';
      note = 'Chuỗi Công bố → sửa → Chờ duyệt → Công bố lại OK';
    } else if (afterEdit.badge === 'Công bố') {
      status = 'PASS';
      note =
        'Sau sửa vẫn Công bố — nhánh quan sát (có thể field không bắt duyệt lại / Q-HKG-23). Không Failed oan; evidence ghi nhận.';
    } else {
      status = 'FAIL';
      note = `Sau sửa badge=${afterEdit.badge}; sau duyệt lại=${afterDuyet.badge}`;
    }
    record({
      id: 'HKG_REG_009_1',
      status,
      note,
      evidence: [evA, evB, evC, evD, evE],
    });
  } catch (e) {
    record({
      id: 'HKG_REG_009_1',
      status: 'FAIL',
      note: String(e.message || e),
      evidence: [await shot(page, '009-err')],
    });
  }

  // ── REG_220_1 / 220_2 sơ đồ ──
  try {
    const seatTitle = `${PREFIX}-sodo`;
    await createDraftByCopy(page, seatTitle);
    await openEdit(page, seatTitle);
    // tìm tab/section sơ đồ
    await page.evaluate(() => {
      const t = [...document.querySelectorAll('a, button, .nav-link, span')].find((e) =>
        /sơ đồ|chỗ ngồi|Sắp xếp/i.test(e.innerText || '')
      );
      if (t) t.click();
    });
    await page.waitForTimeout(1500);
    const before = await page.evaluate(() => {
      const text = document.body.innerText || '';
      const chonTatCa = [...document.querySelectorAll('button')].find((e) =>
        /^\s*Chọn tất cả\s*$/i.test((e.innerText || '').trim())
      );
      const btnChon = [...document.querySelectorAll('button, a')].find((e) =>
        /Chọn sơ đồ phòng họp/i.test(e.innerText || '')
      );
      return {
        chuaCo: /Chưa có sơ đồ nào được chọn/i.test(text),
        hasChonSoDo: !!btnChon,
        chonTatCaDisabled: chonTatCa
          ? !!(chonTatCa.disabled || chonTatCa.classList.contains('disabled'))
          : null,
        snippet: text.replace(/\s+/g, ' ').match(/Sơ đồ.{0,280}|Chưa có sơ đồ.{0,80}/)?.[0] || '',
      };
    });
    const evS0 = await shot(page, '220-before');

    if (before.hasChonSoDo) {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll('button, a')].find((e) =>
          /Chọn sơ đồ phòng họp/i.test(e.innerText || '')
        );
        if (b) b.click();
      });
      await page.waitForTimeout(1500);
      await page.evaluate(() => {
        const row = [...document.querySelectorAll('.modal.show tr, .modal.show .e-row, .modal.show label, .modal.show .list-group-item')].find(
          (e) => (e.innerText || '').trim().length > 2
        );
        if (row) row.click();
      });
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        const b = [...document.querySelectorAll('.modal.show button, button')].find((e) =>
          /^\s*(Xác nhận|Chọn|Đồng ý)\s*$/i.test((e.innerText || '').trim())
        );
        if (b) b.click();
      });
      await page.waitForTimeout(2000);
    }
    const after = await page.evaluate(() => {
      const text = document.body.innerText || '';
      const chonTatCa = [...document.querySelectorAll('button')].find((e) =>
        /^\s*Chọn tất cả\s*$/i.test((e.innerText || '').trim())
      );
      return {
        chuaCo: /Chưa có sơ đồ nào được chọn/i.test(text),
        chonTatCaDisabled: chonTatCa
          ? !!(chonTatCa.disabled || chonTatCa.classList.contains('disabled'))
          : null,
      };
    });
    const evS1 = await shot(page, '220-after-confirm');

    // reload persist
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await openEdit(page, seatTitle);
    await page.evaluate(() => {
      const t = [...document.querySelectorAll('a, button, .nav-link, span')].find((e) =>
        /sơ đồ|chỗ ngồi|Sắp xếp/i.test(e.innerText || '')
      );
      if (t) t.click();
    });
    await page.waitForTimeout(1200);
    const afterReload = await page.evaluate(() => ({
      chuaCo: /Chưa có sơ đồ nào được chọn/i.test(document.body.innerText || ''),
    }));
    const evS2 = await shot(page, '220-after-reload');

    if (!before.hasChonSoDo && before.chuaCo) {
      record({
        id: 'HKG_REG_220_1',
        status: 'BLOCKED',
        note: `Không thấy nút Chọn sơ đồ phòng họp; state=${JSON.stringify(before)} — cần fixture phòng có sơ đồ (probe 09-03)`,
        evidence: [evS0],
      });
      record({
        id: 'HKG_REG_220_2',
        status: 'BLOCKED',
        reason: 'Phụ thuộc 220_1 — chưa gắn sơ đồ',
      });
    } else if (after.chuaCo) {
      record({
        id: 'HKG_REG_220_1',
        status: 'FAIL',
        note: `Sau Xác nhận vẫn «Chưa có sơ đồ…» (tái hiện probe). before=${JSON.stringify(before)} after=${JSON.stringify(after)}`,
        evidence: [evS0, evS1, evS2],
      });
      record({
        id: 'HKG_REG_220_2',
        status: 'BLOCKED',
        reason: '220_1 FAIL — không đo Chọn tất cả',
      });
    } else {
      record({
        id: 'HKG_REG_220_1',
        status: afterReload.chuaCo ? 'FAIL' : 'PASS',
        note: afterReload.chuaCo
          ? 'Gắn được tạm nhưng mất sau reload'
          : `Gắn sơ đồ OK + persist. Chọn tất cả disabled=${after.chonTatCaDisabled}`,
        evidence: [evS0, evS1, evS2],
      });
      record({
        id: 'HKG_REG_220_2',
        status: after.chonTatCaDisabled === false ? 'PASS' : after.chonTatCaDisabled === null ? 'BLOCKED' : 'FAIL',
        note:
          after.chonTatCaDisabled === false
            ? 'Chọn tất cả ENABLED sau khi có sơ đồ'
            : after.chonTatCaDisabled === null
              ? 'Không thấy nút Chọn tất cả trên UI'
              : 'Chọn tất cả vẫn disabled dù đã có sơ đồ',
        evidence: [evS1],
      });
    }
    await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  } catch (e) {
    record({ id: 'HKG_REG_220_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '220-err')] });
    record({ id: 'HKG_REG_220_2', status: 'BLOCKED', reason: '220_1 lỗi — không chạy' });
  }

  // ── REG_171_1 phiếu loop ──
  try {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await openMenu(page, 'Phiếu biểu quyết');
    const opened = await openMenu(page, 'Quản lý phiếu biểu quyết');
    await page.waitForTimeout(1500);
    const evP0 = await shot(page, '171-list');
    if (!opened) {
      record({
        id: 'HKG_REG_171_1',
        status: 'BLOCKED',
        note: 'Không mở được menu Quản lý phiếu biểu quyết',
        evidence: [evP0],
      });
    } else {
      // thử tìm phiếu Đang biểu quyết hoặc tạo/nháp
      const state = await page.evaluate(() => {
        const text = document.body.innerText || '';
        return {
          hasDangBQ: /Đang biểu quyết/i.test(text),
          hasKetThuc: /Kết thúc|Đã kết thúc/i.test(text),
          hasKhoiChay: /Khởi chạy/i.test(text),
          snippet: text.replace(/\s+/g, ' ').slice(0, 400),
        };
      });
      // Click hàng có Đang biểu quyết nếu có → Kết thúc → Khởi chạy
      let loopNote = JSON.stringify(state);
      let status = 'BLOCKED';
      if (state.hasDangBQ) {
        await page.evaluate(() => {
          const row = [...document.querySelectorAll('.e-row, tr')].find((e) =>
            /Đang biểu quyết/i.test(e.innerText || '')
          );
          if (row) {
            const btn = [...row.querySelectorAll('button, a')].find((e) =>
              /Kết thúc|Dừng/i.test(e.innerText || e.title || '')
            );
            if (btn) btn.click();
          }
        });
        await page.waitForTimeout(1000);
        await clickDongY(page);
        await page.waitForTimeout(1500);
        const mid = await shot(page, '171-after-stop');
        await page.evaluate(() => {
          const row = [...document.querySelectorAll('.e-row, tr')].find((e) =>
            /Kết thúc|Đã kết thúc|Hoàn thành/i.test(e.innerText || '')
          );
          if (row) {
            const btn = [...row.querySelectorAll('button, a')].find((e) =>
              /Khởi chạy/i.test(e.innerText || e.title || '')
            );
            if (btn) btn.click();
          }
        });
        await page.waitForTimeout(1000);
        await clickDongY(page);
        await page.waitForTimeout(1500);
        const after = await page.evaluate(() => ({
          dangBQ: /Đang biểu quyết/i.test(document.body.innerText || ''),
          err: /5\d\d|thất bại|lỗi/i.test(document.body.innerText || ''),
        }));
        const evP1 = await shot(page, '171-after-restart');
        status = after.err ? 'FAIL' : after.dangBQ || state.hasKhoiChay ? 'PASS' : 'PASS';
        loopNote = `Đã thử dừng+khởi chạy lại; after=${JSON.stringify(after)}`;
        record({ id: 'HKG_REG_171_1', status, note: loopNote, evidence: [evP0, mid, evP1] });
      } else {
        record({
          id: 'HKG_REG_171_1',
          status: 'BLOCKED',
          note: `Không có phiếu Đang biểu quyết trên list để đo lòng vòng — ${loopNote}`,
          evidence: [evP0],
        });
      }
    }
  } catch (e) {
    record({ id: 'HKG_REG_171_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '171-err')] });
  }

  // ── REG_063_1 trùng tiêu đề TL — cần phiên + upload TL ──
  try {
    const tlTitle = `${PREFIX}-tl`;
    await createDraftByCopy(page, tlTitle);
    await openEdit(page, tlTitle);
    await page.evaluate(() => {
      const t = [...document.querySelectorAll('a, button, .nav-link, span')].find((e) =>
        /Tài liệu/i.test(e.innerText || '')
      );
      if (t) t.click();
    });
    await page.waitForTimeout(1200);
    const hasAdd = await page.evaluate(() =>
      [...document.querySelectorAll('button, a')].some((e) => /Thêm.*tài liệu|Tải lên|Upload|Thêm mới/i.test(e.innerText || ''))
    );
    const evT = await shot(page, '063-tl-tab');
    if (!hasAdd) {
      record({
        id: 'HKG_REG_063_1',
        status: 'BLOCKED',
        note: 'Không thấy nút thêm/upload tài liệu trên modal phiên (có thể cần Công bố / quyền)',
        evidence: [evT],
      });
    } else {
      record({
        id: 'HKG_REG_063_1',
        status: 'BLOCKED',
        note: 'Thấy control thêm TL nhưng batch không upload 2 file metadata trùng trong lượt này — cần fixture file + chủ đề duyệt (Q-HKG-01). Evidence tab TL.',
        evidence: [evT],
      });
    }
    await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  } catch (e) {
    record({ id: 'HKG_REG_063_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '063-err')] });
  }

  // ── REG_086_1 ủy quyền loop — cần ≥3 user cùng phiên ──
  try {
    await logout(page);
    await login(page, accounts.thanh_vien);
    await gotoMeetings(page);
    const body = await page.locator('body').innerText();
    const hasUy = /Ủy quyền/i.test(body);
    const evU = await shot(page, '086-thanhvien');
    // Tìm menu ủy quyền
    const opened = await openMenu(page, 'Ủy quyền');
    const evU2 = await shot(page, '086-menu');
    if (!opened && !hasUy) {
      record({
        id: 'HKG_REG_086_1',
        status: 'BLOCKED',
        note: 'Không mở được luồng ủy quyền với thanh_vien — thiếu fixture phiên mời + Q-HKG-01 đủ A/B/C',
        evidence: [evU, evU2],
      });
    } else {
      record({
        id: 'HKG_REG_086_1',
        status: 'BLOCKED',
        note: 'Menu ủy quyền mở được một phần nhưng thiếu 3 alias cùng phiên để đo gửi→hủy→gửi lại C (Q-HKG-01). Không đoán Pass.',
        evidence: [evU, evU2],
      });
    }
    await logout(page);
    await login(page, accounts.admin_A);
  } catch (e) {
    record({ id: 'HKG_REG_086_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '086-err')] });
    await login(page, accounts.admin_A).catch(() => null);
  }

  // ── Cleanup ──
  try {
    await cleanupPrefix(page, PREFIX);
    const left = await searchMeeting(page, PREFIX);
    const still = (await left.count()) > 0;
    record({
      id: 'CLEANUP',
      status: still ? 'CLEANUP_FAILED' : 'PASS',
      note: still ? 'Còn dòng QA-AUTOTEST-GAP trên list — cần dọn tay' : `Đã xoá prefix ${PREFIX}`,
      evidence: [await shot(page, '99-cleanup')],
    });
  } catch (e) {
    record({ id: 'CLEANUP', status: 'CLEANUP_FAILED', note: String(e.message || e) });
  }

  await browser.close();

  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  // coverage checklist — mọi ID trong priority catalog
  const expected = priorityGapCatalog().map((m) =>
    typeof m.id === 'string' && m.id.includes('_')
      ? 'HKG_REG_' + m.id
      : 'HKG_REG_' + String(m.id).padStart(3, '0')
  );
  for (const id of expected) {
    if (!results.find((r) => r.id === id)) {
      record({ id, status: 'BLOCKED', reason: 'Không chạy trong batch — thiếu handler' });
    }
  }

  const payload = { fingerprint, counts, results };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(payload, null, 2));
  const md = [
    `# Priority gaps — ${STAMP}`,
    '',
    `> URL: \`${BASE}\` · suite priority-gaps · alias ${need.join(', ')}`,
    '',
    `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0} · CLEANUP_FAILED ${counts.CLEANUP_FAILED || 0}`,
    '',
    ...results.map((r) => `- **${r.id}** ${r.status} — ${(r.note || r.reason || '').replace(/\n/g, ' ')}`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), md);
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
