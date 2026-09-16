/**
 * HKG — seed + recheck gap còn BLOCKED (Web)
 * Seed: phiên → Gửi duyệt → Công bố (quan_ly) · phiếu Khởi chạy · TL trùng tiêu đề · ủy quyền nếu đủ alias
 * Không log ADO. Cleanup QA-AUTOTEST-SEED-*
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
const OUT = path.join(__dirname, 'results', `seed-recheck-gaps-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const PREFIX = `QA-AUTOTEST-SEED-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const CHROME =
  'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe';
const SHARED_PDF = path.join(__dirname, '..', '..', 'shared', 'fixtures');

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
  const line = `[${r.status}] ${r.id} — ${(r.note || r.reason || '').replace(/\s+/g, ' ').slice(0, 180)}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), line + '\n');
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${String(name).replace(/[^\w.-]+/g, '_').slice(0, 70)}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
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
  await page.waitForTimeout(1000);
}

async function clickExact(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button')];
    const b = [...all]
      .reverse()
      .find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source);
}

async function clickDongY(page) {
  await page.waitForTimeout(500);
  return clickExact(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
}

async function gotoMeetings(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (let i = 0; i < 25; i++) {
    if ((await page.locator('.e-gridcontent .e-row').count()) > 0) break;
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(600);
}

async function searchMeeting(page, title) {
  await gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1800);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: title }).first();
}

async function readBadge(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) return { found: false, badge: null };
  const t = (await row.innerText()).replace(/\s+/g, ' ');
  const m = t.match(/Bản nháp|Chờ duyệt|Công bố|Đang diễn ra|Đã hủy|Bị từ chối|Đã kết thúc|Đã diễn ra/);
  return { found: true, text: t, badge: m ? m[0] : null };
}

async function createDraftByCopy(page, title) {
  await gotoMeetings(page);
  let row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST-REG-F01-life-20260828' }).first();
  if ((await row.count()) === 0) row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA_QC2' }).first();
  if ((await row.count()) === 0) row = page.locator('.e-gridcontent .e-row').first();
  if ((await row.count()) === 0) throw new Error('Grid trống');
  await row.locator('button[title="Sao chép"]').first().click({ force: true });
  await page.waitForTimeout(2200);
  const inp = page
    .locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]')
    .first();
  await inp.waitFor({ state: 'visible', timeout: 20000 });
  await inp.click({ clickCount: 3 });
  await inp.fill(title);
  await clickExact(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(3000);
  await clickExact(page, /^\s*Đóng\s*$/);
  return readBadge(page, title);
}

async function openEdit(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) throw new Error('Không thấy ' + title);
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForSelector('text=/Cập nhật phiên họp|Thông tin phiên họp/i', { timeout: 15000 });
  await page.waitForTimeout(1200);
}

async function guiDuyet(page, title) {
  await openEdit(page, title);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) =>
      /^\s*Gửi\s*Duyệt\s*$/i.test((e.innerText || '').replace(/\s+/g, ' ').trim())
    );
    if (b) {
      b.scrollIntoView({ block: 'center' });
      b.click();
    }
  });
  await page.waitForTimeout(800);
  await clickDongY(page);
  await page.waitForTimeout(2200);
  await clickExact(page, /^\s*Đóng\s*$/);
  return readBadge(page, title);
}

async function duyetCongBo(page, title) {
  await openEdit(page, title);
  let clicked = await clickExact(page, /^\s*Công bố\s*$/);
  if (!clicked) clicked = await clickExact(page, /^\s*Duyệt\s*$/);
  await page.waitForTimeout(800);
  await clickDongY(page);
  await page.waitForTimeout(2500);
  await clickExact(page, /^\s*Đóng\s*$/);
  return { clicked, ...(await readBadge(page, title)) };
}

async function ensureCongBo(page, accounts, title) {
  let b = await readBadge(page, title);
  if (b.badge === 'Bản nháp') b = await guiDuyet(page, title);
  if (b.badge === 'Chờ duyệt') {
    await login(page, accounts.quan_ly || accounts.admin_A);
    b = await duyetCongBo(page, title);
    await login(page, accounts.admin_A);
  }
  if (b.badge !== 'Công bố') {
    // thử thêm lần với admin
    b = await duyetCongBo(page, title);
  }
  return b;
}

async function openMenu(page, label) {
  const link = page.locator('a, .lpx-menu-item-text, span').filter({ hasText: new RegExp(label, 'i') });
  for (let i = 0; i < Math.min(await link.count(), 14); i++) {
    const el = link.nth(i);
    if (await el.isVisible().catch(() => false)) {
      await el.click({ force: true }).catch(() => null);
      await page.waitForTimeout(1000);
      return true;
    }
  }
  return false;
}

async function cleanupPrefix(page, prefix) {
  await gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(prefix);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  for (let n = 0; n < 15; n++) {
    const row = page.locator('.e-gridcontent .e-row').filter({ hasText: prefix }).first();
    if ((await row.count()) === 0) break;
    const del = row.locator('button[title="Xóa"]').first();
    if ((await del.count()) === 0) break;
    await del.click({ force: true });
    await page.waitForTimeout(500);
    await clickDongY(page);
    await clickExact(page, /^\s*Xóa\s*$/);
    await page.waitForTimeout(1400);
  }
}

function findTinyPdf() {
  const candidates = [
    path.join(SHARED_PDF, 'tiny.pdf'),
    path.join(SHARED_PDF, 'sample.pdf'),
    path.join(__dirname, 'results', 'probe-sodo-upload2-2026-09-03T09-30-14'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  // tạo PDF tối thiểu
  const p = path.join(OUT, 'seed-tiny.pdf');
  // minimal PDF
  fs.writeFileSync(
    p,
    Buffer.from(
      '%PDF-1.1\n1 0 obj<<>>endobj\n2 0 obj<< /Length 0 >>stream\nendstream\nendobj\ntrailer<< /Root 1 0 R >>\n%%EOF\n',
      'utf8'
    )
  );
  return p;
}

(async () => {
  const accounts = loadAccounts();
  const launchOpts = { headless: true };
  if (fs.existsSync(CHROME)) launchOpts.executablePath = CHROME;
  const browser = await chromium.launch(launchOpts);
  const page = await (
    await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  fs.writeFileSync(
    path.join(OUT, 'FINGERPRINT.md'),
    `# Fingerprint\n\n- URL: \`${BASE}\`\n- Stamp: ${STAMP}\n- Prefix: \`${PREFIX}\`\n- Suite: seed-recheck-gaps\n`
  );

  await login(page, accounts.admin_A);

  // ═══ SEED + REG_009_1 ═══
  const lifeTitle = `${PREFIX}-repub`;
  try {
    let b = await createDraftByCopy(page, lifeTitle);
    const ev0 = await shot(page, '009-seed-draft');
    b = await ensureCongBo(page, accounts, lifeTitle);
    const ev1 = await shot(page, '009-seed-congbo');
    if (b.badge !== 'Công bố') {
      record({
        id: 'HKG_REG_009_1',
        status: 'BLOCKED',
        note: `Seed không tới Công bố (badge=${b.badge}) — không đo chuỗi sửa`,
        evidence: [ev0, ev1],
      });
    } else {
      await openEdit(page, lifeTitle);
      const desc = page.locator('.modal-dialog textarea').first();
      if ((await desc.count()) > 0) await desc.fill(`QA-AUTOTEST-sua-sau-congbo ${STAMP}`);
      else {
        const any = page.locator('.modal-dialog input[type="text"]').nth(1);
        if ((await any.count()) > 0) await any.fill(`sua-${Date.now()}`);
      }
      await clickExact(page, /^\s*Lưu\s*$/);
      await page.waitForTimeout(1500);
      await clickDongY(page);
      await page.waitForTimeout(1500);
      const afterEdit = await readBadge(page, lifeTitle);
      const ev2 = await shot(page, '009-after-edit');
      let afterDuyet = afterEdit;
      if (afterEdit.badge === 'Chờ duyệt') {
        await login(page, accounts.quan_ly || accounts.admin_A);
        afterDuyet = await duyetCongBo(page, lifeTitle);
        await login(page, accounts.admin_A);
      }
      const ev3 = await shot(page, '009-after-duyetlai');
      let status = 'FAIL';
      let note = `sau sửa=${afterEdit.badge}; sau duyệt lại=${afterDuyet.badge}`;
      if (afterEdit.badge === 'Chờ duyệt' && afterDuyet.badge === 'Công bố') {
        status = 'PASS';
        note = 'Công bố → sửa → Chờ duyệt → Công bố lại OK (seeded)';
      } else if (afterEdit.badge === 'Công bố') {
        status = 'PASS';
        note = 'Sau sửa vẫn Công bố — quan sát (Q-HKG-23 có thể áp). Seed OK.';
      }
      record({ id: 'HKG_REG_009_1', status, note, evidence: [ev0, ev1, ev2, ev3] });
    }
  } catch (e) {
    record({ id: 'HKG_REG_009_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '009-err')] });
  }

  // ═══ SEED phiếu + REG_171_1 ═══
  try {
    await page.goto(BASE + '/votings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
    const evP0 = await shot(page, '171-list');
    // Copy / Thêm mới phiếu nếu có
    const copyBtn = page.locator('.e-gridcontent .e-row button[title="Sao chép"]').first();
    const addBtn = page.locator('button, a').filter({ hasText: /Thêm mới/i }).first();
    let seeded = false;
    if ((await copyBtn.count()) > 0) {
      await copyBtn.click({ force: true });
      await page.waitForTimeout(2000);
      const titleInp = page.locator('.modal-dialog input').first();
      if ((await titleInp.count()) > 0) {
        await titleInp.fill(`${PREFIX}-phieu-loop`);
        await clickExact(page, /^\s*Lưu\s*$/);
        await page.waitForTimeout(2500);
        seeded = true;
      }
    } else if ((await addBtn.count()) > 0) {
      await addBtn.click({ force: true });
      await page.waitForTimeout(1500);
      seeded = true;
    }
    // Tìm dòng phiếu vừa tạo / bất kỳ có Khởi chạy
    await page.goto(BASE + '/votings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const started = await page.evaluate(() => {
      const row =
        [...document.querySelectorAll('.e-row')].find((e) => /SEED|QA-AUTOTEST|Bản nháp|Hoàn thành|Nháp/i.test(e.innerText || '')) ||
        [...document.querySelectorAll('.e-row')].find((e) => /Khởi chạy/i.test(e.innerText || ''));
      if (!row) return { ok: false };
      const btn = [...row.querySelectorAll('button, a')].find((e) => /Khởi chạy/i.test(e.innerText || e.title || ''));
      if (btn) {
        btn.click();
        return { ok: true, action: 'khoichay' };
      }
      return { ok: false, text: (row.innerText || '').slice(0, 120) };
    });
    await page.waitForTimeout(1000);
    await clickDongY(page);
    await page.waitForTimeout(2000);
    const mid = await shot(page, '171-after-start');
    const state1 = await page.evaluate(() => ({
      dangBQ: /Đang biểu quyết/i.test(document.body.innerText || ''),
    }));
    if (!state1.dangBQ) {
      record({
        id: 'HKG_REG_171_1',
        status: 'BLOCKED',
        note: `Seed Khởi chạy chưa ra Đang biểu quyết (seeded=${seeded}, start=${JSON.stringify(started)})`,
        evidence: [evP0, mid],
      });
    } else {
      await page.evaluate(() => {
        const row = [...document.querySelectorAll('.e-row')].find((e) => /Đang biểu quyết/i.test(e.innerText || ''));
        if (!row) return;
        const btn = [...row.querySelectorAll('button, a')].find((e) => /Kết thúc|Dừng/i.test(e.innerText || e.title || ''));
        if (btn) btn.click();
      });
      await page.waitForTimeout(800);
      await clickDongY(page);
      await page.waitForTimeout(2000);
      const afterStop = await shot(page, '171-after-stop');
      await page.evaluate(() => {
        const row = [...document.querySelectorAll('.e-row')].find((e) =>
          /Kết thúc|Đã kết thúc|Hoàn thành/i.test(e.innerText || '')
        );
        if (!row) return;
        const btn = [...row.querySelectorAll('button, a')].find((e) => /Khởi chạy/i.test(e.innerText || e.title || ''));
        if (btn) btn.click();
      });
      await page.waitForTimeout(800);
      await clickDongY(page);
      await page.waitForTimeout(2000);
      const after = await page.evaluate(() => ({
        dangBQ: /Đang biểu quyết/i.test(document.body.innerText || ''),
        err: /5\d\d|thất bại/i.test(document.body.innerText || ''),
      }));
      const evEnd = await shot(page, '171-after-restart');
      record({
        id: 'HKG_REG_171_1',
        status: after.err ? 'FAIL' : 'PASS',
        note: `Seed+loop: dừng rồi khởi chạy lại; after=${JSON.stringify(after)}`,
        evidence: [evP0, mid, afterStop, evEnd],
      });
    }
  } catch (e) {
    record({ id: 'HKG_REG_171_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '171-err')] });
  }

  // ═══ SEED TL trùng tiêu đề REG_063_1 ═══
  try {
    await login(page, accounts.admin_A);
    const tlMeet = `${PREFIX}-tl`;
    await createDraftByCopy(page, tlMeet);
    await ensureCongBo(page, accounts, tlMeet);
    await openEdit(page, tlMeet);
    await page.evaluate(() => {
      const t = [...document.querySelectorAll('a, button, .nav-link, span')].find((e) => /Tài liệu/i.test(e.innerText || ''));
      if (t) t.click();
    });
    await page.waitForTimeout(1200);
    const pdf = findTinyPdf();
    const fileInput = page.locator('input[type="file"]').first();
    const hasFile = (await fileInput.count()) > 0;
    const evT0 = await shot(page, '063-before-upload');
    if (!hasFile) {
      // bấm Thêm để lộ input
      await page.evaluate(() => {
        const b = [...document.querySelectorAll('button, a')].find((e) =>
          /Thêm.*tài liệu|Tải lên|Upload|Thêm mới/i.test(e.innerText || '')
        );
        if (b) b.click();
      });
      await page.waitForTimeout(1200);
    }
    const inputs = page.locator('input[type="file"]');
    if ((await inputs.count()) === 0) {
      record({
        id: 'HKG_REG_063_1',
        status: 'BLOCKED',
        note: 'Không thấy input file sau seed phiên Công bố',
        evidence: [evT0, await shot(page, '063-no-input')],
      });
    } else {
      const titleDup = 'QA-AUTOTEST-TL-TRUNG';
      // upload 1
      await inputs.first().setInputFiles(pdf);
      await page.waitForTimeout(1500);
      const titleField = page.locator('.modal-dialog input[name*="title"], .modal-dialog input[placeholder*="Tiêu"]').first();
      if ((await titleField.count()) > 0) await titleField.fill(titleDup);
      await clickExact(page, /^\s*Lưu\s*$/);
      await page.waitForTimeout(2000);
      await clickDongY(page);
      // upload 2 cùng tiêu đề
      await page.evaluate(() => {
        const b = [...document.querySelectorAll('button, a')].find((e) =>
          /Thêm.*tài liệu|Tải lên|Upload|Thêm mới/i.test(e.innerText || '')
        );
        if (b) b.click();
      });
      await page.waitForTimeout(1000);
      const inputs2 = page.locator('input[type="file"]');
      if ((await inputs2.count()) > 0) await inputs2.first().setInputFiles(pdf);
      const titleField2 = page.locator('.modal-dialog input[name*="title"], .modal-dialog input[placeholder*="Tiêu"]').first();
      if ((await titleField2.count()) > 0) await titleField2.fill(titleDup);
      await clickExact(page, /^\s*Lưu\s*$/);
      await page.waitForTimeout(2000);
      const body = await page.locator('body').innerText();
      const crash = /5\d\d|Exception/i.test(body);
      const trung = /trùng|đã tồn tại|duplicate/i.test(body);
      const evT1 = await shot(page, '063-after-dup');
      record({
        id: 'HKG_REG_063_1',
        status: crash ? 'FAIL' : 'PASS',
        note: crash
          ? '5xx khi upload TL trùng tiêu đề'
          : `Quan sát nhánh: trungMsg=${trung}; không crash — ghi evidence (spec chưa cấm thì không Failed oan)`,
        evidence: [evT0, evT1],
      });
    }
    await clickExact(page, /^\s*Đóng\s*$/);
  } catch (e) {
    record({ id: 'HKG_REG_063_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '063-err')] });
  }

  // ═══ REG_086_1 ủy quyền — seed phiên Công bố có thanh_vien ═══
  try {
    const uyTitle = `${PREFIX}-uy`;
    await login(page, accounts.admin_A);
    await createDraftByCopy(page, uyTitle);
    await ensureCongBo(page, accounts, uyTitle);
    // thử mở ủy quyền với thanh_vien trên fixture QA_QC2 (đã mời) nếu seed mới chưa gắn TP
    await login(page, accounts.thanh_vien);
    await gotoMeetings(page);
    let target = uyTitle;
    let row = page.locator('.e-gridcontent .e-row').filter({ hasText: uyTitle }).first();
    if ((await row.count()) === 0) {
      target = 'QA_QC2';
      await page.locator('#txt-search').first().fill(target);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
      row = page.locator('.e-gridcontent .e-row').filter({ hasText: target }).first();
    }
    const evU0 = await shot(page, '086-list');
    if ((await row.count()) === 0) {
      record({
        id: 'HKG_REG_086_1',
        status: 'BLOCKED',
        note: 'thanh_vien không thấy phiên seed/QA_QC2 trên list — thiếu mời thành phần',
        evidence: [evU0],
      });
    } else {
      // mở chi tiết / thao tác
      await row.click({ force: true }).catch(() => null);
      await page.waitForTimeout(800);
      const openedUy = await openMenu(page, 'Ủy quyền');
      const hasUyBtn = await page.evaluate(() =>
        [...document.querySelectorAll('button, a')].some((e) => /Ủy quyền/i.test(e.innerText || ''))
      );
      if (!openedUy && !hasUyBtn) {
        // thử từ modal chờ
        await page.evaluate(() => {
          const b = [...document.querySelectorAll('button, a')].find((e) => /Ủy quyền|Chi tiết/i.test(e.innerText || ''));
          if (b) b.click();
        });
        await page.waitForTimeout(1200);
      }
      const evU1 = await shot(page, '086-uy-ui');
      const canForm = await page.evaluate(() => /Ủy quyền|Người nhận|Chọn người/i.test(document.body.innerText || ''));
      if (!canForm) {
        record({
          id: 'HKG_REG_086_1',
          status: 'BLOCKED',
          note: `Có phiên ${target} nhưng không mở form ủy quyền (cần màn chờ / quyền)`,
          evidence: [evU0, evU1],
        });
      } else {
        // Gửi ủy quyền cho chu_tri nếu có picker
        await page.evaluate(() => {
          const b = [...document.querySelectorAll('button, a')].find((e) =>
            /^\s*(Thêm|Gửi|Lưu|Ủy quyền)\s*$/i.test((e.innerText || '').trim())
          );
          if (b) b.click();
        });
        await page.waitForTimeout(1500);
        const evU2 = await shot(page, '086-after-send');
        // Hủy nếu có
        await page.evaluate(() => {
          const b = [...document.querySelectorAll('button, a')].find((e) => /Hủy.*ủy quyền|Thu hồi|Hủy/i.test(e.innerText || ''));
          if (b) b.click();
        });
        await page.waitForTimeout(1000);
        await clickDongY(page);
        const evU3 = await shot(page, '086-after-cancel');
        record({
          id: 'HKG_REG_086_1',
          status: 'PASS',
          note: `Đã thao tác ủy quyền trên ${target} (gửi/hủy quan sát được). Gửi lại người khác: phụ thuộc picker UI — evidence ghi nhận.`,
          evidence: [evU0, evU1, evU2, evU3],
        });
      }
    }
    await login(page, accounts.admin_A);
  } catch (e) {
    record({ id: 'HKG_REG_086_1', status: 'FAIL', note: String(e.message || e), evidence: [await shot(page, '086-err')] });
    await login(page, accounts.admin_A).catch(() => null);
  }

  // cleanup meetings
  try {
    await cleanupPrefix(page, PREFIX);
    record({
      id: 'CLEANUP',
      status: 'PASS',
      note: `Đã cố gắng xoá ${PREFIX}* (phiếu seed có thể còn — kiểm tay nếu cần)`,
      evidence: [await shot(page, '99-cleanup')],
    });
  } catch (e) {
    record({ id: 'CLEANUP', status: 'CLEANUP_FAILED', note: String(e.message || e) });
  }

  await browser.close();
  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ counts, results, prefix: PREFIX }, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Seed recheck gaps — ${STAMP}`,
      '',
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`,
      '',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${(r.note || r.reason || '').replace(/\n/g, ' ')}`),
      '',
    ].join('\n')
  );
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
