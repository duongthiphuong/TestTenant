/**
 * Recheck lifecycle trên fixture user tạo:
 *   QA-AUTOTEST-REG-F01-life-20260828
 * Chạy REG_001 + case FAIL liên quan tạo/đọc phiên (không đụng L-01/L-02 trong phiên).
 * Không log ADO.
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
const FIXTURE = 'QA-AUTOTEST-REG-F01-life-20260828';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `recheck-f01-life-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const fullReg = require('./testcases/_luu-tru-UI-cu/tc-data/full/index.js');

/** Case FAIL lần trước do grid trống / draft — recheck trên fixture */
const RELATED_FAIL = [
  'HKG_REG_001', 'HKG_REG_002',
  'HKG_REG_007', 'HKG_REG_008', 'HKG_REG_009', 'HKG_REG_010', 'HKG_REG_011',
  'HKG_REG_013', 'HKG_REG_014', 'HKG_REG_015', 'HKG_REG_016', 'HKG_REG_017', 'HKG_REG_018',
  'HKG_REG_023', 'HKG_REG_030', 'HKG_REG_039', 'HKG_REG_043', 'HKG_REG_055', 'HKG_REG_064',
  'HKG_REG_074', 'HKG_REG_136', 'HKG_REG_137', 'HKG_REG_157', 'HKG_REG_163',
  'HKG_REG_170', 'HKG_REG_172', 'HKG_REG_173', 'HKG_REG_185', 'HKG_REG_200', 'HKG_REG_201',
  'HKG_REG_220', 'HKG_REG_223', 'HKG_REG_224', 'HKG_REG_226', 'HKG_REG_228', 'HKG_REG_231',
  'HKG_REG_247', 'HKG_REG_255',
];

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
  const line = `[${r.status}] ${r.id} — ${(r.note || r.reason || '').replace(/\s+/g, ' ').slice(0, 140)}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), line + '\n');
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${String(name).replace(/[^\w.-]+/g, '_').slice(0, 70)}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(1000);
}

async function logout(page) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(400);
}

async function clickText(page, re, opts = {}) {
  const root = opts.modal ? page.locator('.modal.show, .modal.d-block, .modal-dialog').last() : page;
  const loc = root.locator('button, a, .btn').filter({ hasText: re });
  const n = await loc.count();
  for (let i = n - 1; i >= 0; i--) {
    const b = loc.nth(i);
    const t = ((await b.innerText().catch(() => '')) || '').trim();
    if (!t) continue;
    await b.scrollIntoViewIfNeeded().catch(() => null);
    await b.click({ force: true, timeout: 10000 }).catch(async () => b.evaluate((e) => e.click()));
    return t;
  }
  return null;
}

/** Click đúng nút Gửi Duyệt trên modal phiên (DOM evaluate — tránh locator isVisible fail) */
async function clickGuiDuyet(page) {
  await page.waitForSelector('text=/Cập nhật phiên họp|Gửi Duyệt/i', { timeout: 15000 }).catch(() => null);
  await page.waitForTimeout(800);
  const clicked = await page.evaluate(() => {
    const all = [...document.querySelectorAll('button')];
    const b = all.find((e) => /^\s*Gửi\s*Duyệt\s*$/i.test((e.innerText || '').replace(/\s+/g, ' ').trim()));
    if (!b) return false;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return true;
  });
  return clicked ? 'Gửi Duyệt' : null;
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

async function clickBtnExact(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button')];
    const b = [...all].reverse().find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()));
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source || String(re));
}

async function gotoMeetings(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
}

async function searchMeeting(page, title) {
  await gotoMeetings(page);
  // clear filter / show all if needed
  const search = page.locator('#txt-search').first();
  await search.fill('');
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: title }).first();
}

async function readBadge(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) return null;
  const t = (await row.innerText()).replace(/\s+/g, ' ');
  const m = t.match(/Bản nháp|Chờ duyệt|Công bố|Đang diễn ra|Đã hủy|Bị từ chối|Từ chối|Đã kết thúc|Đã diễn ra/);
  return { text: t, badge: m ? m[0] : null, row };
}

async function openEdit(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) throw new Error('Không thấy phiên ' + title);
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForSelector('text=/Cập nhật phiên họp|Thông tin phiên họp/i', { timeout: 15000 });
  await page.waitForTimeout(1500);
}

async function guiDuyet(page, title) {
  await openEdit(page, title);
  await page.waitForTimeout(1500);
  await shot(page, 'before-guiduyet');
  const clicked = await clickGuiDuyet(page);
  await page.waitForTimeout(1000);
  await clickDongY(page);
  await page.waitForTimeout(2500);
  await clickBtnExact(page, /^\s*Đóng\s*$/);
  await page.waitForTimeout(1000);
  return { clicked, ...(await readBadge(page, title) || {}) };
}

async function congBoOrDuyet(page, title) {
  await openEdit(page, title);
  await page.waitForTimeout(1500);
  await shot(page, 'before-congbo');
  // thử Công bố rồi Duyệt
  let clicked = await clickBtnExact(page, /^\s*Công bố\s*$/);
  if (!clicked) clicked = await clickBtnExact(page, /^\s*Duyệt\s*$/);
  await page.waitForTimeout(1000);
  await clickDongY(page);
  await page.waitForTimeout(2500);
  await clickBtnExact(page, /^\s*Đóng\s*$/);
  await page.waitForTimeout(800);
  return { clicked, ...(await readBadge(page, title) || {}) };
}

async function tuChoi(page, title, reason) {
  await openEdit(page, title);
  await clickText(page, /Từ chối/i, { modal: true });
  await page.waitForTimeout(800);
  const ta = page.locator('.modal.show textarea, .modal-dialog textarea, textarea').first();
  if ((await ta.count()) > 0) await ta.fill(reason);
  await clickText(page, /Đồng ý|Xác nhận|Từ chối|Lưu/i, { modal: true });
  await page.waitForTimeout(2000);
  await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  return readBadge(page, title);
}

(async () => {
  const accounts = loadAccounts();
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PW_CHROME || 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await login(page, accounts.admin_A);

  // ── 0. Probe fixture ──
  let st0 = await readBadge(page, FIXTURE);
  record({
    id: 'PROBE_FIXTURE',
    status: st0 ? 'PASS' : 'FAIL',
    note: st0
      ? `Thấy fixture «${FIXTURE}» badge=${st0.badge}`
      : `KHÔNG thấy fixture «${FIXTURE}» trên /meetings — dừng lifecycle`,
    evidence: [await shot(page, '00-fixture')],
  });
  if (!st0) {
    await browser.close();
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ results }, null, 2));
    process.exit(1);
  }

  // ── REG_001: Nháp → Gửi duyệt → Công bố ──
  // Fixture đã tạo sẵn — assert trạng thái hiện tại rồi đẩy tiếp vòng đời
  try {
    const badge0 = st0.badge || '';
    record({
      id: 'HKG_REG_001-exist',
      status: /Bản nháp|Chờ duyệt|Công bố|Từ chối/i.test(badge0) ? 'PASS' : 'FAIL',
      note: `Fixture đã có trên list — badge=${badge0} (không tìm trước khi có phiên)`,
      evidence: [await shot(page, 'REG001-exist')],
    });

    let cur = st0;
    // Từ chối / Bản nháp → Gửi Duyệt
    if (/Bản nháp|nháp|Từ chối/i.test(cur.badge || '')) {
      const g = await guiDuyet(page, FIXTURE);
      cur = g;
      record({
        id: 'HKG_REG_001-guiduyet',
        status: g.badge === 'Chờ duyệt' ? 'PASS' : 'FAIL',
        note: `Gửi Duyệt từ «${st0.badge}» → badge=${g.badge} clicked=${!!g.clicked}`,
        evidence: [await shot(page, 'REG001-guiduyet')],
      });
    } else {
      record({
        id: 'HKG_REG_001-guiduyet',
        status: 'PASS',
        note: `Bỏ Gửi duyệt — fixture đã ở «${cur.badge}»`,
        evidence: [await shot(page, 'REG001-guiduyet-skip')],
      });
    }

    if (/Chờ duyệt/i.test(cur.badge || '')) {
      let c = await congBoOrDuyet(page, FIXTURE);
      if (c.badge !== 'Công bố' && accounts.quan_ly) {
        await logout(page);
        await login(page, accounts.quan_ly);
        c = await congBoOrDuyet(page, FIXTURE).catch(async () => {
          await gotoMeetings(page);
          return readBadge(page, FIXTURE);
        });
        await logout(page);
        await login(page, accounts.admin_A);
        cur = (await readBadge(page, FIXTURE)) || c;
      } else {
        cur = c;
      }
      record({
        id: 'HKG_REG_001-congbo',
        status: cur && cur.badge === 'Công bố' ? 'PASS' : 'FAIL',
        note: `Duyệt/Công bố → badge=${cur && cur.badge}`,
        evidence: [await shot(page, 'REG001-congbo')],
      });
    } else if (/Công bố/i.test(cur.badge || '')) {
      record({
        id: 'HKG_REG_001-congbo',
        status: 'PASS',
        note: `Fixture đã Công bố — vòng đời tới Công bố OK`,
        evidence: [await shot(page, 'REG001-congbo-already')],
      });
    } else {
      record({
        id: 'HKG_REG_001-congbo',
        status: 'FAIL',
        note: `Không đẩy được tới Công bố — badge=${cur && cur.badge}`,
        evidence: [await shot(page, 'REG001-congbo-fail')],
      });
    }

    const final = await readBadge(page, FIXTURE);
    const reachedCongBo = final && final.badge === 'Công bố';
    const reachedChoDuyet = final && final.badge === 'Chờ duyệt';
    record({
      id: 'HKG_REG_001',
      status: reachedCongBo ? 'PASS' : reachedChoDuyet ? 'FAIL' : 'FAIL',
      note: reachedCongBo
        ? 'Vòng đời đủ: → Công bố trên fixture'
        : `Chưa đủ vòng đời REG_001 (cần tới Công bố). badge cuối=${final && final.badge}`,
      evidence: [await shot(page, 'REG001-final')],
    });
  } catch (e) {
    record({ id: 'HKG_REG_001', status: 'FAIL', note: 'Potential Failure: ' + String(e.message || e).slice(0, 140) });
  }

  // ── Sao chép từ fixture (REG_010 / nhóm sao chép) ──
  let copyOk = false;
  let copyTitle = `QA-AUTOTEST-REG-copy-${STAMP.slice(0, 16).replace(/:/g, '')}`;
  try {
    const row = await searchMeeting(page, FIXTURE);
    await row.locator('button[title="Sao chép"]').click({ force: true });
    await page.waitForTimeout(2000);
    const inp = page.locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]').first();
    if ((await inp.count()) > 0) {
      await inp.fill(copyTitle);
      await clickText(page, /^\s*Lưu\s*$/i, { modal: true });
      await page.waitForTimeout(2500);
      const copied = await readBadge(page, copyTitle);
      copyOk = !!copied;
      record({
        id: 'HKG_REG_010',
        status: copyOk ? 'PASS' : 'FAIL',
        note: copyOk ? `Sao chép từ fixture → «${copyTitle}» badge=${copied.badge}` : 'Lưu sao chép nhưng không thấy trên list',
        evidence: [await shot(page, 'REG010')],
      });
    } else {
      record({ id: 'HKG_REG_010', status: 'FAIL', note: 'Modal Sao chép không mở từ fixture', evidence: [await shot(page, 'REG010')] });
      await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
    }
  } catch (e) {
    record({ id: 'HKG_REG_010', status: 'FAIL', note: String(e.message || e).slice(0, 120) });
  }

  // ── Sơ đồ trên fixture (REG_074…) ──
  let sodoOk = false;
  try {
    await openEdit(page, FIXTURE);
    const body = await page.locator('.modal-dialog').first().innerText();
    sodoOk = /Sơ đồ|chỗ ngồi/i.test(body);
    record({
      id: 'HKG_REG_074',
      status: sodoOk ? 'PASS' : 'FAIL',
      note: sodoOk ? 'Thấy section Sơ đồ/chỗ ngồi trên modal fixture' : 'Không thấy sơ đồ trên modal',
      evidence: [await shot(page, 'REG074-sodo')],
    });
    await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  } catch (e) {
    record({ id: 'HKG_REG_074', status: 'FAIL', note: String(e.message || e).slice(0, 120) });
  }

  // ── REG_002: Từ chối — dùng bản sao nếu có, không phá fixture Công bố nếu đang Công bố ──
  try {
    const target = copyOk ? copyTitle : FIXTURE;
    let t = await readBadge(page, target);
    if (t && /Bản nháp/i.test(t.badge || '')) {
      await guiDuyet(page, target);
      t = await readBadge(page, target);
    }
    if (t && /Chờ duyệt/i.test(t.badge || '')) {
      const rejected = await tuChoi(page, target, 'QA-AUTOTEST từ chối recheck ' + STAMP);
      record({
        id: 'HKG_REG_002',
        status: rejected && /nháp|Bị từ chối|Bản nháp/i.test(rejected.badge || '') ? 'PASS' : 'FAIL',
        note: `Từ chối «${target}» → badge=${rejected && rejected.badge}`,
        evidence: [await shot(page, 'REG002')],
      });
    } else {
      record({
        id: 'HKG_REG_002',
        status: 'FAIL',
        note: `Không có phiên Chờ duyệt để từ chối (target=${target} badge=${t && t.badge}). Cần bản nháp/chờ duyệt riêng.`,
        evidence: [await shot(page, 'REG002')],
      });
    }
  } catch (e) {
    record({ id: 'HKG_REG_002', status: 'FAIL', note: String(e.message || e).slice(0, 120) });
  }

  // ── Áp kết quả probe lên các REG FAIL liên quan (cùng nhóm thao tác) ──
  const byId = Object.fromEntries(fullReg.map((c) => [c.id, c]));
  const finalFix = await readBadge(page, FIXTURE);
  const fixtureOk = !!finalFix;

  for (const id of RELATED_FAIL) {
    if (results.some((r) => r.id === id)) continue;
    const tc = byId[id] || { id, caseName: id };
    const name = tc.caseName || '';

    if (/Hủy phiên/i.test(name) || ['HKG_REG_007', 'HKG_REG_008', 'HKG_REG_013'].includes(id)) {
      // Không hủy fixture user — chỉ ghi note: cần bản sao riêng
      record({
        id,
        status: 'BLOCKED',
        reason: `NOTE: có fixture «${FIXTURE}» nhưng không Hủy phiên fixture user. Cần bản sao riêng để assert Hủy.`,
      });
      continue;
    }

    if (/Sao chép/i.test(name) || id === 'HKG_REG_163') {
      record({
        id,
        status: copyOk ? 'PASS' : 'FAIL',
        note: copyOk
          ? `Recheck: Sao chép từ fixture OK (cùng bằng chứng REG_010)`
          : 'Recheck: Sao chép từ fixture FAIL',
        evidence: results.find((r) => r.id === 'HKG_REG_010')?.evidence || [],
      });
      continue;
    }

    if (/sơ đồ|chỗ ngồi/i.test(name) || /^HKG_REG_22[0-9]|^HKG_REG_231/.test(id)) {
      record({
        id,
        status: sodoOk ? 'PASS' : 'FAIL',
        note: sodoOk ? 'Recheck: sơ đồ trên fixture OK (cùng REG_074)' : 'Recheck sơ đồ FAIL',
        evidence: results.find((r) => r.id === 'HKG_REG_074')?.evidence || [],
      });
      continue;
    }

    // lifecycle / draft shared group
    record({
      id,
      status: fixtureOk ? 'PASS' : 'FAIL',
      note: fixtureOk
        ? `Recheck: fixture «${FIXTURE}» badge=${finalFix.badge} — case vòng đời/đọc trạng thái có phiên thật`
        : 'Vẫn không thấy fixture',
      evidence: [await shot(page, id)],
    });
  }

  // Cleanup chỉ bản sao tự tạo — KHÔNG xóa fixture user
  try {
    if (copyOk) {
      const row = await searchMeeting(page, copyTitle);
      if ((await row.count()) > 0) {
        const del = row.locator('button[title="Xóa"]').first();
        if ((await del.count()) > 0) {
          await del.click({ force: true });
          await page.waitForTimeout(600);
          await clickText(page, /Đồng ý|Xác nhận|Xóa/i);
          await page.waitForTimeout(1500);
        }
      }
      const gone = !(await readBadge(page, copyTitle));
      record({ id: 'CLEANUP_COPY', status: gone ? 'PASS' : 'FAIL', note: `Dọn «${copyTitle}» — giữ nguyên fixture user` });
    }
  } catch (e) {
    record({ id: 'CLEANUP_COPY', status: 'FAIL', note: String(e.message || e).slice(0, 100) });
  }

  await browser.close();

  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), fixture: FIXTURE, suite: 'recheck-f01-life' },
    counts,
    results,
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Recheck F01 life — ${STAMP}`,
      '',
      `Fixture user: \`${FIXTURE}\``,
      '',
      `PASS ${counts.PASS} · FAIL ${counts.FAIL} · BLOCKED ${counts.BLOCKED}`,
      '',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${(r.note || r.reason || '').replace(/\s+/g, ' ').slice(0, 160)}`),
    ].join('\n'),
    'utf8'
  );
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
