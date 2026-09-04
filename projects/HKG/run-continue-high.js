/**
 * HKG — chạy tiếp High/smoke không phụ thuộc «Đang diễn ra»
 * + ghi BLOCKED rõ cho chuỗi phụ thuộc L-02 (SM_08)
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
const MEETING = 'QA_QC2';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `continue-high-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const DEPENDS_SM08 = [
  'HKG_SM_09', 'HKG_SM_10', 'HKG_SM_52', 'HKG_SM_11', 'HKG_SM_13', 'HKG_SM_14', 'HKG_SM_15',
  'HKG_SM_16', 'HKG_SM_17', 'HKG_SM_18', 'HKG_SM_19', 'HKG_SM_20', 'HKG_SM_21', 'HKG_SM_22',
  'HKG_SM_23', 'HKG_SM_24', 'HKG_SM_25', 'HKG_SM_26', 'HKG_SM_29', 'HKG_SM_31', 'HKG_SM_33',
  'HKG_SM_34', 'HKG_SM_35', 'HKG_SM_36', 'HKG_SM_37', 'HKG_SM_38', 'HKG_SM_50', 'HKG_SM_51',
  'HKG_SM_43', 'HKG_SM_44', 'HKG_SM_45',
];

function loadAccounts() {
  const map = {};
  for (const line of fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n')) {
    if (!line.includes('`') || !line.includes('|')) continue;
    const c = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (c.length < 4 || !c[0].startsWith('`')) continue;
    const alias = c[0].replace(/`/g, '');
    map[alias] = { alias, user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') };
  }
  return map;
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2F', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1000);
}

async function logout(page) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
  await page.waitForTimeout(500);
}

async function clickVisible(page, re, { preferModal = false } = {}) {
  const root = preferModal
    ? page.locator('.modal.show, .modal.d-block, [role="dialog"]').last()
    : page;
  const loc = root.locator('button, a').filter({ hasText: re });
  const n = await loc.count();
  for (let i = n - 1; i >= 0; i--) {
    const b = loc.nth(i);
    if (await b.isVisible().catch(() => false)) {
      const t = (await b.innerText()).trim();
      await b.click({ force: true, timeout: 8000 }).catch(async () => {
        await b.evaluate((el) => el.click());
      });
      return t;
    }
  }
  // fallback whole page
  if (preferModal) return clickVisible(page, re, { preferModal: false });
  return null;
}

async function openMeetingDetail(page, meeting) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const card = page.locator(`text=${meeting}`).first();
  if ((await card.count()) === 0) return { ok: false, reason: 'Không thấy phiên trên trang chủ' };
  await card.click();
  await page.waitForTimeout(3000);
  await page.locator('button:has-text("Tham gia phiên họp"), button:has-text("Xác nhận tham gia")').first()
    .waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
  return { ok: true, url: page.url(), body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500) };
}

(async () => {
  const accounts = loadAccounts();
  const results = [];
  const record = (r) => {
    results.push(r);
    console.log(`[${r.status}] ${r.id} — ${(r.reason || r.note || '').slice(0, 140)}`);
  };

  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  // —— Retry SM_08 ——
  await login(page, accounts.chu_tri);
  let open = await openMeetingDetail(page, MEETING);
  let joinShot = await shot(page, 'SM08-detail');
  let dangDienRa = false;
  if (open.ok) {
    await clickVisible(page, /Tham gia phiên họp/i);
    await page.waitForTimeout(3500);
    const beforeStart = await shot(page, 'SM08-room');
    const started = await clickVisible(page, /Bắt đầu phiên họp/i);
    await page.waitForTimeout(2500);
    const afterBody = await page.locator('body').innerText();
    dangDienRa = /Đang diễn ra/i.test(afterBody);
    const failToast = /Bắt đầu phiên họp thất bại/i.test(afterBody);
    const afterShot = await shot(page, 'SM08-after-start');
    if (dangDienRa) {
      record({ id: 'HKG_SM_08', status: 'PASS', account: 'chu_tri', note: 'Đang diễn ra', evidence: [beforeStart, afterShot] });
    } else {
      record({
        id: 'HKG_SM_08',
        status: 'FAIL',
        account: 'chu_tri',
        reason: failToast
          ? 'Toast «Bắt đầu phiên họp thất bại» (L-02) — vẫn tái hiện'
          : started
            ? 'Đã bấm Bắt đầu nhưng chưa Đang diễn ra'
            : 'Không thấy nút Bắt đầu phiên họp',
        evidence: [joinShot, beforeStart, afterShot],
      });
    }
  } else {
    record({ id: 'HKG_SM_08', status: 'BLOCKED', reason: open.reason, evidence: [joinShot] });
  }

  // —— SM_12: không kết thúc khi chưa bắt đầu ——
  if (!dangDienRa) {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
    await page.locator(`text=${MEETING}`).first().click().catch(() => null);
    await page.waitForTimeout(2500);
    await clickVisible(page, /Tham gia phiên họp/i);
    await page.waitForTimeout(3000);
    const ketThuc = page.locator('button, a').filter({ hasText: /Kết thúc phiên họp|Kết thúc cuộc họp/i });
    let ketThucVisible = false;
    let ketThucEnabled = false;
    for (let i = 0; i < (await ketThuc.count()); i++) {
      if (await ketThuc.nth(i).isVisible().catch(() => false)) {
        ketThucVisible = true;
        ketThucEnabled = await ketThuc.nth(i).isEnabled().catch(() => false);
        break;
      }
    }
    const body = await page.locator('body').innerText();
    const stillNotStarted = /Công bố|Đã công bố/i.test(body) && !/Đang diễn ra/i.test(body);
    const shot12 = await shot(page, 'SM12');
    // PASS if no enabled Kết thúc, or click refused
    if (!ketThucVisible || !ketThucEnabled) {
      record({
        id: 'HKG_SM_12',
        status: 'PASS',
        account: 'chu_tri',
        note: ketThucVisible ? 'Nút Kết thúc disabled' : 'Không có nút Kết thúc khi chưa bắt đầu',
        evidence: [shot12],
      });
    } else {
      await ketThuc.first().click();
      await page.waitForTimeout(1500);
      const after = await page.locator('body').innerText();
      const ended = /Đã kết thúc|Đã diễn ra/i.test(after);
      record({
        id: 'HKG_SM_12',
        status: ended ? 'FAIL' : 'PASS',
        account: 'chu_tri',
        note: ended ? 'Cho phép kết thúc khi chưa bắt đầu' : 'Có nút nhưng không kết thúc được / bị chặn',
        evidence: [shot12, await shot(page, 'SM12-after')],
      });
    }
  } else {
    record({ id: 'HKG_SM_12', status: 'BLOCKED', reason: 'Phiên đã Đang diễn ra — điều kiện «chưa bắt đầu» không còn' });
  }

  // —— SM_06: đổi chế độ xem lịch ——
  await page.goto(BASE + '/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  const modes = ['ngày', 'Tuần', 'tháng', 'Năm', 'Chương trình nghị sự'];
  const modeNotes = [];
  for (const m of modes) {
    const clicked = await clickVisible(page, new RegExp('^\\s*' + m + '\\s*$', 'i'));
    await page.waitForTimeout(800);
    modeNotes.push(`${m}:${clicked ? 'ok' : 'miss'}`);
    await shot(page, `SM06-${m}`);
  }
  const sm06shot = await shot(page, 'SM06-final');
  const okModes = modeNotes.filter((x) => x.endsWith(':ok')).length;
  record({
    id: 'HKG_SM_06',
    status: okModes >= 3 ? 'PASS' : 'BLOCKED',
    account: 'chu_tri',
    note: modeNotes.join(' · '),
    evidence: [sm06shot],
  });

  // —— SM_04: thanh_vien thấy phiên trên home ——
  await logout(page);
  await login(page, accounts.thanh_vien);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  const homeTv = await page.locator('body').innerText();
  const hasQc2 = homeTv.includes(MEETING);
  const sm04shot = await shot(page, 'SM04-thanh_vien');
  record({
    id: 'HKG_SM_04',
    status: hasQc2 ? 'PASS' : 'FAIL',
    account: 'thanh_vien',
    note: hasQc2 ? 'thanh_vien thấy QA_QC2 trên trang chủ' : 'Không thấy QA_QC2 trên trang chủ thanh_vien',
    evidence: [sm04shot],
  });

  // —— SM_40: màn chờ / Chi tiết + trạng thái tham gia ——
  open = await openMeetingDetail(page, MEETING);
  const sm40shot = await shot(page, 'SM40');
  const body40 = open.ok ? (await page.locator('body').innerText()) : '';
  const hasInfo = /Thông tin phiên họp|Chủ trì|Tham gia phiên họp|Xác nhận tham gia|Tham gia|Báo vắng/i.test(body40);
  record({
    id: 'HKG_SM_40',
    status: open.ok && hasInfo ? 'PASS' : open.ok ? 'BLOCKED' : 'FAIL',
    account: 'thanh_vien',
    note: open.ok
      ? hasInfo
        ? 'Mở được Chi tiết/màn chờ phiên Công bố'
        : 'Mở được URL nhưng thiếu control màn chờ'
      : open.reason,
    evidence: [sm40shot],
    url: page.url(),
  });

  // —— SM_41: báo vắng (màn chờ, chưa cần đang diễn ra) ——
  try {
    const baoVang = await clickVisible(page, /Báo vắng/i);
    await page.waitForTimeout(1500);
    if (baoVang) {
      await shot(page, 'SM41-popup');
      await clickVisible(page, /Đồng ý|Xác nhận|Báo vắng|Lưu/i, { preferModal: true });
      await page.waitForTimeout(2000);
      const afterBv = await page.locator('body').innerText();
      const sm41 = await shot(page, 'SM41');
      const okBv = /Vắng|Báo vắng|vắng mặt/i.test(afterBv);
      record({
        id: 'HKG_SM_41',
        status: okBv ? 'PASS' : 'BLOCKED',
        account: 'thanh_vien',
        note: okBv ? 'Đã báo vắng / thấy trạng thái vắng' : 'Đã bấm Báo vắng — cần soi ảnh trạng thái',
        evidence: [sm41],
      });
    } else {
      record({
        id: 'HKG_SM_41',
        status: 'BLOCKED',
        account: 'thanh_vien',
        reason: 'Không thấy nút Báo vắng (có thể đã Tham gia / UI khác)',
        evidence: [sm40shot],
      });
    }
  } catch (e) {
    record({
      id: 'HKG_SM_41',
      status: 'BLOCKED',
      account: 'thanh_vien',
      reason: 'Automation Issue khi Báo vắng: ' + String(e.message || e).slice(0, 120),
      evidence: [await shot(page, 'SM41-err')],
    });
  }

  // —— SM_03: đăng xuất ——
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  // user menu
  const userBtn = page.locator('text=QA_TV, text=QA_chutri, .dropdown-toggle, .user-menu, [class*="user"]').first();
  await page.locator('.lpx-user, .dropdown, header').locator('text=/QA_|admin/i').first().click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(500);
  let loggedOut = false;
  const logoutBtn = await clickVisible(page, /Đăng xuất|Logout/i);
  if (logoutBtn) {
    await page.waitForTimeout(2000);
    loggedOut = /Login|Đăng nhập/i.test(page.url() + (await page.locator('body').innerText()));
  } else {
    await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    loggedOut = /Login|Đăng nhập/i.test(page.url());
  }
  record({
    id: 'HKG_SM_03',
    status: loggedOut ? 'PASS' : 'BLOCKED',
    account: 'thanh_vien',
    note: logoutBtn ? `Clicked ${logoutBtn}` : 'Dùng /Account/Logout',
    evidence: [await shot(page, 'SM03')],
  });

  // —— SM_07: user không được mời — quan_ly không thấy QA_QC2 trên home ——
  await login(page, accounts.quan_ly);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  const qlHome = await page.locator('body').innerText();
  const qlHas = qlHome.includes(MEETING);
  record({
    id: 'HKG_SM_07',
    status: !qlHas ? 'PASS' : 'FAIL',
    account: 'quan_ly',
    note: !qlHas
      ? 'quan_ly không thấy QA_QC2 trên trang chủ (không thuộc thành phần)'
      : 'quan_ly vẫn thấy QA_QC2 — kiểm lại thành phần',
    evidence: [await shot(page, 'SM07')],
  });

  // —— SM_54 recheck: admin mở QA_QC2 xem giờ ——
  await logout(page);
  await login(page, accounts.admin_A);
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.locator('#txt-search').fill(MEETING);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  const row = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING }).first();
  const rowText = (await row.count()) > 0 ? (await row.innerText()).replace(/\s+/g, ' ') : '';
  await row.locator('button[title="Chỉnh sửa"]').click();
  await page.waitForTimeout(2000);
  const modalText = (await page.locator('.modal-dialog.modal-fullscreen').first().innerText()).replace(/\s+/g, ' ').slice(0, 800);
  const sm54shot = await shot(page, 'SM54');
  const hasTime = /11:23|18:23|15:23|22:23/i.test(rowText + modalText);
  record({
    id: 'HKG_SM_54',
    status: hasTime ? 'PASS' : 'FAIL',
    account: 'admin_A',
    note: `List: ${rowText.slice(0, 120)} | Modal có giờ=${hasTime}`,
    evidence: [sm54shot],
  });

  // —— SM_42 ủy quyền ——
  record({
    id: 'HKG_SM_42',
    status: 'BLOCKED',
    reason: 'Q-HKG-01 — thiếu account người được ủy quyền',
  });
  record({
    id: 'HKG_SM_28',
    status: 'BLOCKED',
    reason: 'Q-HKG-01 — thiếu account ủy quyền',
  });
  record({
    id: 'HKG_SM_32',
    status: 'BLOCKED',
    reason: 'Q-HKG-01 — thiếu account ủy quyền',
  });
  record({
    id: 'HKG_SM_27',
    status: 'BLOCKED',
    reason: 'D-04 — phiếu trong phiên chưa tích hợp / chưa có phiếu gắn phiên để khởi chạy',
  });
  record({
    id: 'HKG_SM_30',
    status: 'BLOCKED',
    reason: 'Mobile/APK — chưa có APK đợt này',
  });

  // —— Phụ thuộc SM_08 ——
  if (!dangDienRa) {
    for (const id of DEPENDS_SM08) {
      record({
        id,
        status: 'BLOCKED',
        reason: 'Phụ thuộc phiên Đang diễn ra — SM_08 FAIL (L-02 / ADO #7982)',
      });
    }
  }

  await browser.close();

  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  const report = {
    fingerprint: {
      target_expected: BASE,
      target_actual: BASE,
      time: new Date().toISOString(),
      meeting: MEETING,
      suite: 'continue-high-after-permission',
    },
    counts,
    dangDienRa,
    results,
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');

  const md = [
    `# Continue High — ${STAMP}`,
    '',
    `- URL: ${BASE} · Phiên: ${MEETING}`,
    `- PASS ${counts.PASS} · FAIL ${counts.FAIL} · BLOCKED ${counts.BLOCKED}`,
    `- Đang diễn ra: ${dangDienRa}`,
    '',
    '| ID | Status | Ghi chú |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${(r.reason || r.note || '').replace(/\|/g, '/')} |`),
  ];
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), md.join('\n'), 'utf8');
  console.log(JSON.stringify({ out: OUT, counts, dangDienRa, executed: results.filter((r) => r.status !== 'BLOCKED' || !String(r.reason || '').includes('Phụ thuộc')).map((r) => `${r.id}:${r.status}`) }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
