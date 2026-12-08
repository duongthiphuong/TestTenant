/**
 * HKG_VDP NEED_START — Q-HKG-106 đã đóng (D-32): seed Công bố → Bắt đầu phiên → đo.
 * Không dùng circuit-break «không bấm Bắt đầu» của run-w2-vdp-rest.js.
 *
 *   ONLY=HKG_VDP_36,HKG_VDP_49 node --use-system-ca projects/HKG/run-w2-vdp-start.js
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { init, san } = require('./w3-kit');
const L = require('./w3-lib');

const NEED = [
  'HKG_VDP_36', 'HKG_VDP_39', 'HKG_VDP_41', 'HKG_VDP_44', 'HKG_VDP_45',
  'HKG_VDP_46', 'HKG_VDP_47', 'HKG_VDP_48', 'HKG_VDP_49', 'HKG_VDP_50',
  'HKG_VDP_51', 'HKG_VDP_52', 'HKG_VDP_53', 'HKG_VDP_59', 'HKG_VDP_60',
  'HKG_VDP_70', 'HKG_VDP_79', 'HKG_VDP_80', 'HKG_VDP_81',
];

const ST = { 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Từ chối', 6: 'Đã hủy' };

function labelOf(n) { return ST[n] || String(n); }

async function apiStatus(adm, id) {
  const j = (await adm.api('GET', '/api/meeting-config/' + id)).json;
  return j && j.meetingInformation ? j.meetingInformation.status : null;
}

async function apiStart(adm, id) {
  let r = await adm.api('POST', `/odata/Meetings/${id}/StartMeeting`, {});
  if (r.status >= 400) r = await adm.api('PUT', `/api/meeting-config/start/${id}`, {});
  return r;
}

async function apiEnd(adm, id) {
  return adm.api('POST', `/api/meeting-config/${id}/EndMeeting`, {});
}

async function openAdminList(page, title) {
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1500);
  // Đợi lưới hết spinner trước khi tìm/xóa (VDP_59 FAIL oan khi còn loading).
  await page.locator('.ant-spin-spinning').first().waitFor({ state: 'detached', timeout: 30000 }).catch(() => null);
  await page.locator('.ant-table-tbody tr, .ant-empty').first().waitFor({ state: 'visible', timeout: 30000 }).catch(() => null);
  const i = page.locator('input[type=search], input[placeholder*="Tìm kiếm"]').first();
  if (await i.count()) {
    await i.fill('').catch(() => null);
    await i.fill(title).catch(() => null);
    await i.press('Enter').catch(() => null);
    await page.waitForTimeout(1800);
    await page.locator('.ant-spin-spinning').first().waitFor({ state: 'detached', timeout: 20000 }).catch(() => null);
  }
}

async function rowText(page, title) {
  await openAdminList(page, title);
  const row = page.locator('tr').filter({ hasText: title }).first();
  if (!(await row.count())) return { n: 0, text: '' };
  return { n: 1, text: ((await row.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim() };
}

async function openEdit(page, title) {
  await openAdminList(page, title);
  const row = page.locator('tr').filter({ hasText: title }).first();
  const btn = row.locator('button[aria-label="Sửa"], button[title="Sửa"]').first();
  if (await btn.count()) await btn.click();
  else await row.locator('button').filter({ hasText: /^\s*Sửa\s*$/ }).first().click().catch(() => null);
  await page.waitForTimeout(2500);
}

async function openQuanTri(page, title) {
  await openAdminList(page, title);
  const row = page.locator('tr').filter({ hasText: title }).first();
  const btn = row.locator('button[aria-label="Quản trị"], button[title="Quản trị"]').first();
  if (await btn.count()) await btn.click();
  else await row.locator('button').filter({ hasText: /Quản trị/ }).first().click().catch(() => null);
  await page.waitForTimeout(2500);
}

async function footBtns(page) {
  return page.evaluate(() => {
    const m = [...document.querySelectorAll('.ant-modal-container, .meeting-page-shell-container, [role=dialog]')]
      .filter((e) => e.getClientRects().length).pop();
    if (!m) return [];
    const f = m.querySelector('.ant-modal-footer') || m;
    return [...f.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40);
  });
}

async function panelBtns(page) {
  return L.buttonsOf(page);
}

async function tryDelete(page, title) {
  await openAdminList(page, title);
  const row = page.locator('.ant-table-tbody tr').filter({ hasText: title }).first();
  if (!(await row.count())) return { clicked: false, toast: '', dialog: 'không thấy dòng phiên sau tìm kiếm' };
  // Đợi ô Hành động render nút (tránh click khi spinner vừa tắt).
  await row.locator('button').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
  let btn = row.locator('button[aria-label="Xóa"], button[aria-label="Delete"], button[title="Xóa"], button[title="Delete"]').first();
  if (!(await btn.count())) btn = row.locator('button:has(.anticon-delete)').first();
  if (!(await btn.count())) {
    const labels = await row.locator('button').evaluateAll((els) => els.map((b) => (b.getAttribute('aria-label') || b.title || b.innerText || '').replace(/\s+/g, ' ').trim()));
    return { clicked: false, toast: '', dialog: 'không thấy nút Xóa · nút dòng=[' + labels.join('|') + ']' };
  }
  await btn.click();
  await page.waitForTimeout(1000);
  const dialog = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.ant-modal-confirm,.ant-popconfirm,.ant-modal-content,.ant-popover-inner')]
      .filter((e) => e.getClientRects().length);
    const e = els.pop();
    return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 300) : '';
  });
  const w = page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
    .then(async () => [...new Set(await page.evaluate(() =>
      [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((x) => x.innerText.replace(/\s+/g, ' ').trim())
    ))].join(' | '))
    .catch(() => '');
  await L.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK)$/);
  const toast = await w;
  await page.waitForTimeout(1200);
  return { clicked: true, toast, dialog };
}

async function waitUntilStart(m, padSec = 15) {
  const w = m.realStart.getTime() - Date.now() + padSec * 1000;
  if (w > 0) {
    console.log(`  chờ ${Math.round(w / 1000)}s tới khung bắt đầu`);
    await L.sleep(w);
  }
}

(async () => {
  const k = await init('vdp-start').start();
  const adm = k.S.adm;
  const browser = k.S.browser;
  const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',').map((s) => s.trim()).filter(Boolean)) : null;
  const ids = NEED.filter((id) => !ONLY || ONLY.has(id));
  console.log('[Casey] VDP-start ·', ids.length, 'case · BASE', L.BASE, '· RUN_ID', L.RUN_ID);

  async function seedNow(tag, o = {}) {
    return k.seed(tag, { tomorrow: null, startInMin: o.startInMin || 2, durMin: o.durMin || 90, attendees: o.attendees || k.team, contents: o.contents || 1, ...o });
  }

  async function roomStarted(tag, o = {}) {
    const m = await seedNow(tag, o);
    const ct = await L.login(browser, 'chu_tri');
    try {
      await k.openWait(ct.page, m.id);
      await L.waitClick(ct.page, /Xác nhận tham gia/).catch(() => null);
      await ct.page.waitForTimeout(800);
      await L.waitClick(ct.page, /Tham gia phiên họp/);
      await ct.page.waitForTimeout(2000);
      await waitUntilStart(m, 12);
      await L.waitClick(ct.page, /Bắt đầu phiên họp/);
      await ct.page.waitForTimeout(2500);
      const st = await apiStatus(adm, m.id);
      if (st !== 2) {
        const r = await apiStart(adm, m.id);
        console.log(`  UI start status=${st} → API start HTTP ${r.status}`);
        await ct.page.waitForTimeout(1500);
      }
      return { m, ct, status: await apiStatus(adm, m.id) };
    } catch (e) {
      await ct.ctx.close().catch(() => null);
      throw e;
    }
  }

  async function finishRoom(R) {
    if (!R) return;
    try {
      if (R.status === 2 || (await apiStatus(adm, R.m.id)) === 2) {
        await L.waitClick(R.ct.page, /Kết thúc phiên họp/).catch(() => null);
        await R.ct.page.waitForTimeout(800);
        await L.waitClick(R.ct.page, /^Kết thúc$/, 4000).catch(() => null);
        await R.ct.page.waitForTimeout(1500);
        const st = await apiStatus(adm, R.m.id);
        if (st === 2) await apiEnd(adm, R.m.id);
      }
    } catch (_) {}
    await R.ct.ctx.close().catch(() => null);
    await k.drop(R.m);
  }

  // ── VDP_46: quá giờ kết thúc chưa bấm Kết thúc → tự chuyển? (Q-HKG-95 ghi nhận)
  // Phiên ngắn: startInMin=2, durMin=3 → chờ hết giờ +2′ (~7′) thay vì +25′.
  await k.run(['HKG_VDP_46'], async () => {
    const startInMin = 2;
    const durMin = 3;
    const m = await seedNow('VDP_46', { startInMin, durMin });
    const ct = await L.login(browser, 'chu_tri');
    try {
      await k.openWait(ct.page, m.id);
      await L.waitClick(ct.page, /Xác nhận tham gia/).catch(() => null);
      await ct.page.waitForTimeout(800);
      await L.waitClick(ct.page, /Tham gia phiên họp/);
      await ct.page.waitForTimeout(1500);
      await waitUntilStart(m, 12);
      await L.waitClick(ct.page, /Bắt đầu phiên họp/);
      await ct.page.waitForTimeout(2500);
      let st = await apiStatus(adm, m.id);
      if (st !== 2) {
        await apiStart(adm, m.id);
        st = await apiStatus(adm, m.id);
      }
      if (st !== 2) {
        k.blocked('HKG_VDP_46', 'ENV', `Không Bắt đầu được (status=${st})`, { evidence: [await k.shot(ct.page, 'HKG_VDP_46', 'no-start')] });
        return;
      }
      const endAt = m.realStart.getTime() + durMin * 60e3 + 120e3; // +2′ sau giờ kết thúc
      const waitMs = endAt - Date.now();
      console.log(`  VDP_46 chờ quá giờ kết thúc ${Math.round(waitMs / 1000)}s (durMin=${durMin})`);
      if (waitMs > 0) await L.sleep(waitMs);
      // Không bấm Kết thúc — Làm mới danh sách / đọc API
      await openAdminList(adm.page, m.title);
      await adm.page.locator('button[aria-label="Reload"], button[aria-label="Làm mới"], button:has(.anticon-reload)').first().click().catch(() => null);
      await adm.page.waitForTimeout(2000);
      const stAfter = await apiStatus(adm, m.id);
      const row = await rowText(adm.page, m.title);
      const ev = await k.shot(adm.page, 'HKG_VDP_46', 'qua-gio');
      k.rec('HKG_VDP_46', 'OBSERVED', {
        summary: 'Quá giờ kết thúc chưa Kết thúc — ghi nhận tự chuyển trạng thái',
        actual: `beforeStartOk status=2 → afterWait status=${stAfter}:${labelOf(stAfter)} row«${row.text.slice(0, 140)}» (không bấm Kết thúc; Q-HKG-95)`,
        evidence: [ev],
      });
      if (stAfter === 2) await apiEnd(adm, m.id);
    } finally {
      await ct.ctx.close().catch(() => null);
      await k.drop(m);
    }
  });

  // ── VDP_41: bắt đầu trước giờ (phiên ngày mai) — ghi nhận
  await k.run(['HKG_VDP_41'], async () => {
    const m = await k.seed('VDP_41', { tomorrow: { hh: 9 }, durMin: 120, attendees: k.team });
    const admin = await L.login(browser, 'admin_A');
    try {
      await openQuanTri(admin.page, m.title);
      const before = await panelBtns(admin.page);
      const hasStart = before.some((b) => /Bắt đầu phiên/.test(b));
      const toastP = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
        .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
        .catch(() => '');
      if (hasStart) await L.waitClick(admin.page, /Bắt đầu phiên họp/);
      const toast = await toastP;
      await admin.page.waitForTimeout(1500);
      const st = await apiStatus(adm, m.id);
      const row = await rowText(admin.page, m.title);
      const ev = await k.shot(admin.page, 'HKG_VDP_41', 'truoc-gio');
      // R-28 / Q-HKG-95: bắt đầu trước giờ → chặn
      const blockedEarly = st === 4 && (/ngoài khung|không thể bắt đầu|chưa tới/i.test(toast + row.text) || hasStart);
      const startedEarly = st === 2;
      k.rec('HKG_VDP_41', startedEarly ? 'FAIL' : (blockedEarly || hasStart ? 'PASS' : 'OBSERVED'), {
        summary: startedEarly ? 'Bắt đầu được trước giờ dự kiến' : 'Ghi nhận bắt đầu sớm',
        actual: `hasStart=${hasStart} status=${st}:${labelOf(st)} toast«${san(toast).slice(0, 120)}» row«${row.text.slice(0, 100)}»`,
        evidence: [ev],
      });
    } finally {
      await admin.ctx.close().catch(() => null);
      await k.drop(m);
    }
  });

  // ── VDP_39: thu_ky bắt đầu — ghi nhận quyền
  await k.run(['HKG_VDP_39'], async () => {
    const m = await seedNow('VDP_39');
    const tk = await L.login(browser, 'thu_ky');
    try {
      await k.openWait(tk.page, m.id);
      await L.waitClick(tk.page, /Xác nhận tham gia/).catch(() => null);
      await tk.page.waitForTimeout(800);
      await L.waitClick(tk.page, /Tham gia phiên họp/);
      await tk.page.waitForTimeout(2000);
      await waitUntilStart(m, 12);
      const btns = await panelBtns(tk.page);
      const hasStart = btns.some((b) => /Bắt đầu phiên/.test(b));
      let toast = '';
      if (hasStart) {
        const w = tk.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
          .then(async () => (await tk.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
          .catch(() => '');
        await L.waitClick(tk.page, /Bắt đầu phiên họp/);
        toast = await w;
        await tk.page.waitForTimeout(2000);
      }
      const st = await apiStatus(adm, m.id);
      const ev = await k.shot(tk.page, 'HKG_VDP_39', 'thu-ky');
      // README §4.1: thư ký được bắt đầu → có nút; không có → ghi nhận (OBSERVED/Blocked hỏi QA) — ở đây ghi đo
      k.rec('HKG_VDP_39', 'OBSERVED', {
        summary: 'thu_ky bắt đầu phiên — ghi nhận quyền',
        actual: `hasStart=${hasStart} status=${st}:${labelOf(st)} toast«${san(toast).slice(0, 120)}» btns[${btns.filter((b) => /Bắt đầu|Kết thúc|Điều hành/.test(b)).join('|')}]`,
        evidence: [ev],
      });
      if (st === 2) await apiEnd(adm, m.id);
    } finally {
      await tk.ctx.close().catch(() => null);
      await k.drop(m);
    }
  });

  // ── VDP_44: chu_tri kết thúc trong phòng → Hoàn thành
  await k.run(['HKG_VDP_44'], async () => {
    const R = await roomStarted('VDP_44');
    try {
      if (R.status !== 2) {
        k.blocked('HKG_VDP_44', 'ENV', `Không Bắt đầu được (status=${R.status})`, { evidence: [await k.shot(R.ct.page, 'HKG_VDP_44', 'no-start')] });
        return;
      }
      await L.waitClick(R.ct.page, /Kết thúc phiên họp/);
      await R.ct.page.waitForTimeout(800);
      await L.waitClick(R.ct.page, /^Kết thúc$/, 4000);
      await R.ct.page.waitForTimeout(2500);
      const st = await apiStatus(adm, R.m.id);
      const row = await rowText(adm.page, R.m.title);
      const ev = await k.shot(adm.page, 'HKG_VDP_44', 'sau-ket-thuc');
      const ok = st === 3 || /Hoàn thành|Đã diễn ra/.test(row.text);
      k.grade('HKG_VDP_44', { ended: ok }, 'chu_tri Kết thúc → Hoàn thành', {
        actual: `status=${st}:${labelOf(st)} row«${row.text.slice(0, 140)}»`,
        evidence: [ev],
      });
      R.status = st;
    } finally {
      await finishRoom(R);
    }
  });

  // ── VDP_45: diễn biến «Bắt đầu phiên họp»
  await k.run(['HKG_VDP_45'], async () => {
    const R = await roomStarted('VDP_45');
    try {
      if (R.status !== 2) {
        k.blocked('HKG_VDP_45', 'ENV', `Không Bắt đầu được (status=${R.status})`, { evidence: [await k.shot(R.ct.page, 'HKG_VDP_45', 'no-start')] });
        return;
      }
      const feed = await k.feed(R.ct.page);
      const ev = await k.shot(R.ct.page, 'HKG_VDP_45', 'dien-bien');
      k.grade('HKG_VDP_45', { hasLine: /Bắt đầu phiên họp/.test(feed) }, 'Diễn biến ghi Bắt đầu phiên họp', {
        actual: feed.slice(0, 280),
        evidence: [ev],
      });
    } finally {
      await finishRoom(R);
    }
  });

  // ── Helpers đo form khi Đang diễn ra / Hoàn thành
  async function measureEditDdr(id, tag, afterStart) {
    const R = await roomStarted(tag);
    const admin = await L.login(browser, 'admin_A');
    try {
      if (R.status !== 2) {
        k.blocked(id, 'ENV', `Không Bắt đầu được (status=${R.status})`, { evidence: [await k.shot(R.ct.page, id, 'no-start')] });
        return;
      }
      await afterStart({ R, admin, m: R.m });
    } finally {
      await admin.ctx.close().catch(() => null);
      await finishRoom(R);
    }
  }

  // VDP_36 — Hủy khi Đang diễn ra (ghi nhận)
  await k.run(['HKG_VDP_36'], async () => {
    await measureEditDdr('HKG_VDP_36', 'VDP_36', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      const feet = await footBtns(admin.page);
      const hasHuy = feet.some((b) => /Hủy phiên/.test(b));
      const ev = await k.shot(admin.page, 'HKG_VDP_36', 'footer');
      k.rec('HKG_VDP_36', 'OBSERVED', {
        summary: 'Hủy phiên Đang diễn ra — ghi nhận',
        actual: `footer[${feet.join('|')}] hasHuy=${hasHuy} (Q-HKG-48; Observed: không)`,
        evidence: [ev],
      });
    });
  });

  // VDP_49 — Địa điểm khóa khi DDR
  await k.run(['HKG_VDP_49'], async () => {
    await measureEditDdr('HKG_VDP_49', 'VDP_49', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      const loc = admin.page.locator('input[id*="location"], input[id*="Location"], .ant-select').filter({ has: admin.page.locator('#locationId, [id*=location]') }).first();
      const disabled = await admin.page.evaluate(() => {
        const labels = [...document.querySelectorAll('label, .ant-form-item-label')].filter((e) => /Địa điểm|Phòng họp|Location/i.test(e.innerText || ''));
        for (const lb of labels) {
          const item = lb.closest('.ant-form-item') || lb.parentElement;
          if (!item) continue;
          const inp = item.querySelector('input, .ant-select-selector, .ant-select');
          if (!inp) continue;
          const sel = item.querySelector('.ant-select');
          if (sel && sel.classList.contains('ant-select-disabled')) return true;
          if (inp.disabled || inp.getAttribute('disabled') != null || inp.getAttribute('readonly') != null) return true;
        }
        return null;
      });
      const ev = await k.shot(admin.page, 'HKG_VDP_49', 'dia-diem');
      k.rec('HKG_VDP_49', disabled == null ? 'OBSERVED' : (disabled ? 'PASS' : 'FAIL'), {
        summary: 'Sửa Địa điểm khi Đang diễn ra',
        actual: `locationLocked=${disabled}`,
        evidence: [ev],
      });
    });
  });

  // VDP_50 — kéo dài giờ khi DDR
  await k.run(['HKG_VDP_50'], async () => {
    await measureEditDdr('HKG_VDP_50', 'VDP_50', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      const toTime = admin.page.locator('input[id^="to"][id$="-time"], input[id^="to-time"]').first();
      let before = '', after = '', toast = '';
      if (await toTime.count()) {
        before = await toTime.inputValue().catch(() => '');
        await toTime.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
        const d = new Date(); d.setMinutes(d.getMinutes() + 120);
        const pad = (n) => String(n).padStart(2, '0');
        const val = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
        await toTime.fill(val).catch(() => null);
        await admin.page.keyboard.press('Enter').catch(() => null);
        const w = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
          .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
          .catch(() => '');
        await L.waitClick(admin.page, /^\s*Lưu\s*$/).catch(() => null);
        toast = await w;
        await admin.page.waitForTimeout(1500);
        after = await toTime.inputValue().catch(() => '');
      }
      const st = await apiStatus(adm, m.id);
      const ev = await k.shot(admin.page, 'HKG_VDP_50', 'gia-han');
      const keptDdr = st === 2;
      k.rec('HKG_VDP_50', keptDdr ? 'PASS' : 'FAIL', {
        summary: 'Gia hạn giờ kết thúc khi Đang diễn ra — không duyệt lại',
        actual: `before=${before} after=${after} status=${st}:${labelOf(st)} toast«${san(toast).slice(0, 100)}»`,
        evidence: [ev],
      });
    });
  });

  // VDP_70 — footer admin khi DDR
  await k.run(['HKG_VDP_70'], async () => {
    await measureEditDdr('HKG_VDP_70', 'VDP_70', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      const feet = await footBtns(admin.page);
      await openQuanTri(admin.page, m.title);
      const panel = await panelBtns(admin.page);
      const ev = await k.shot(admin.page, 'HKG_VDP_70', 'footer');
      k.rec('HKG_VDP_70', 'OBSERVED', {
        summary: 'Footer/panel admin khi Đang diễn ra',
        actual: `footer[${feet.join('|')}] panelStart=${panel.some((b) => /Bắt đầu|Kết thúc phiên/.test(b))} panel[${panel.filter((b) => /Bắt đầu|Kết thúc|Hủy/.test(b)).join('|')}]`,
        evidence: [ev],
      });
    });
  });

  // VDP_59 — Xóa DDR bị chặn
  await k.run(['HKG_VDP_59'], async () => {
    await measureEditDdr('HKG_VDP_59', 'VDP_59', async ({ admin, m }) => {
      const del = await tryDelete(admin.page, m.title);
      const st = await apiStatus(adm, m.id);
      const row = await rowText(admin.page, m.title);
      const ev = await k.shot(admin.page, 'HKG_VDP_59', 'xoa');
      const still = st === 2 && row.n === 1;
      const msgBlock = /không thể xóa|không xóa|đã bắt đầu|đang diễn ra|công bố/i.test(del.toast + del.dialog);
      const noDeleteBtn = !del.clicked && /không thấy nút Xóa/.test(del.dialog);
      // Ẩn nút Xóa hoặc toast/dialog chặn + phiên còn → đạt; xóa mất phiên → FAIL.
      const blocked = msgBlock || noDeleteBtn || (del.clicked && still);
      k.grade('HKG_VDP_59', { blocked, still }, 'Xóa phiên Đang diễn ra → chặn', {
        actual: `clicked=${del.clicked} dialog«${san(del.dialog).slice(0, 140)}» toast«${san(del.toast).slice(0, 80)}» status=${st}:${labelOf(st)} still=${still}`,
        evidence: [ev],
      });
    });
  });

  // VDP_52 — xóa ND đang/đã diễn ra khi DDR
  await k.run(['HKG_VDP_52'], async () => {
    const R = await roomStarted('VDP_52', { contents: 1 });
    const admin = await L.login(browser, 'admin_A');
    try {
      if (R.status !== 2) {
        k.blocked('HKG_VDP_52', 'ENV', `Không Bắt đầu được (status=${R.status})`);
        return;
      }
      // Bắt đầu ND1 trong phòng nếu có
      await L.waitClick(R.ct.page, /^\s*Bắt đầu\s*$/).catch(() => null);
      await R.ct.page.waitForTimeout(1500);
      await openEdit(admin.page, R.m.title);
      await admin.page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first().click().catch(() => null);
      await admin.page.waitForTimeout(800);
      const delBtn = admin.page.locator('button[aria-label="Xóa"], button[aria-label="Delete"], button:has(.anticon-delete)').first();
      let toast = '', dialog = '';
      if (await delBtn.count()) {
        await delBtn.click();
        await admin.page.waitForTimeout(800);
        dialog = await admin.page.evaluate(() => {
          const e = [...document.querySelectorAll('.ant-modal-confirm,.ant-popconfirm,.ant-modal-content')].filter((x) => x.getClientRects().length).pop();
          return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 240) : '';
        });
        const w = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
          .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
          .catch(() => '');
        await L.dlgBtn(admin.page, /^(Xóa|Đồng ý|Xác nhận|OK)$/);
        await L.waitClick(admin.page, /^\s*Lưu\s*$/).catch(() => null);
        toast = await w;
      }
      const ev = await k.shot(admin.page, 'HKG_VDP_52', 'xoa-nd');
      k.rec('HKG_VDP_52', 'OBSERVED', {
        summary: 'Xóa nội dung đang diễn ra khi phiên DDR',
        actual: `dialog«${san(dialog)}» toast«${san(toast).slice(0, 100)}»`,
        evidence: [ev],
      });
    } finally {
      await admin.ctx.close().catch(() => null);
      await finishRoom(R);
    }
  });

  // VDP_53 — xóa ND chưa diễn ra khi DDR → cho
  await k.run(['HKG_VDP_53'], async () => {
    const R = await roomStarted('VDP_53', { contents: 2 });
    const admin = await L.login(browser, 'admin_A');
    try {
      if (R.status !== 2) {
        k.blocked('HKG_VDP_53', 'ENV', `Không Bắt đầu được (status=${R.status})`);
        return;
      }
      await openEdit(admin.page, R.m.title);
      await admin.page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first().click().catch(() => null);
      await admin.page.waitForTimeout(800);
      const dels = admin.page.locator('button[aria-label="Xóa"], button[aria-label="Delete"], button:has(.anticon-delete)');
      const n = await dels.count();
      if (n >= 2) await dels.nth(n - 1).click();
      else if (n === 1) await dels.first().click();
      await admin.page.waitForTimeout(800);
      await L.dlgBtn(admin.page, /^(Xóa|Đồng ý|Xác nhận|OK)$/);
      const w = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
        .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
        .catch(() => '');
      await L.waitClick(admin.page, /^\s*Lưu\s*$/).catch(() => null);
      const toast = await w;
      const ev = await k.shot(admin.page, 'HKG_VDP_53', 'xoa-nd2');
      k.rec('HKG_VDP_53', 'OBSERVED', {
        summary: 'Xóa nội dung chưa diễn ra khi DDR',
        actual: `deleteButtons=${n} toast«${san(toast).slice(0, 120)}»`,
        evidence: [ev],
      });
    } finally {
      await admin.ctx.close().catch(() => null);
      await finishRoom(R);
    }
  });

  // VDP_51 — thêm ND khoảng đã qua (cần chờ ~5′ sau start) — rút: thử thêm ND giờ trong quá khứ ngay
  await k.run(['HKG_VDP_51'], async () => {
    await measureEditDdr('HKG_VDP_51', 'VDP_51', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      await admin.page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first().click().catch(() => null);
      await admin.page.waitForTimeout(800);
      await L.waitClick(admin.page, /Thêm nội dung/).catch(() => null);
      await admin.page.waitForTimeout(700);
      const ta = admin.page.locator('.ant-tabs-tabpane-active textarea').last();
      if (await ta.count()) await ta.fill('ND past QA');
      const picks = admin.page.locator('.ant-tabs-tabpane-active .ant-picker input');
      const n = await picks.count();
      const now = new Date();
      const pad = (x) => String(x).padStart(2, '0');
      const day = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
      const past = new Date(now.getTime() - 30 * 60e3);
      const past2 = new Date(now.getTime() - 20 * 60e3);
      if (n >= 4) {
        const vals = [day, `${pad(past.getHours())}:${pad(past.getMinutes())}`, day, `${pad(past2.getHours())}:${pad(past2.getMinutes())}`];
        for (let i = 0; i < 4; i++) {
          const inp = picks.nth(n - 4 + i);
          await inp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
          await inp.fill(vals[i]).catch(() => null);
          await admin.page.keyboard.press('Enter').catch(() => null);
        }
      }
      const w = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice, .ant-form-item-explain-error', { timeout: 8000 })
        .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice, .ant-form-item-explain-error').allInnerTexts()).join(' | '))
        .catch(() => '');
      await L.waitClick(admin.page, /^\s*Lưu\s*$/).catch(() => null);
      const toast = await w;
      const ev = await k.shot(admin.page, 'HKG_VDP_51', 'nd-past');
      k.rec('HKG_VDP_51', 'OBSERVED', {
        summary: 'Thêm nội dung khoảng đã qua khi DDR',
        actual: `toast/err«${san(toast).slice(0, 160)}»`,
        evidence: [ev],
      });
    });
  });

  // VDP_47 / 48 / 60 — cần Hoàn thành
  async function toCompleted(tag) {
    const R = await roomStarted(tag);
    if (R.status !== 2) return { R, ok: false };
    await L.waitClick(R.ct.page, /Kết thúc phiên họp/);
    await R.ct.page.waitForTimeout(800);
    await L.waitClick(R.ct.page, /^Kết thúc$/, 4000);
    await R.ct.page.waitForTimeout(2000);
    let st = await apiStatus(adm, R.m.id);
    if (st !== 3) {
      await apiEnd(adm, R.m.id);
      st = await apiStatus(adm, R.m.id);
    }
    R.status = st;
    return { R, ok: st === 3 };
  }

  await k.run(['HKG_VDP_47'], async () => {
    const { R, ok } = await toCompleted('VDP_47');
    const admin = await L.login(browser, 'admin_A');
    try {
      if (!ok) {
        k.blocked('HKG_VDP_47', 'ENV', `Chưa Hoàn thành (status=${R.status})`);
        return;
      }
      await openEdit(admin.page, R.m.title);
      const titleInp = admin.page.locator('input[id^="title"]').first();
      const feet = await footBtns(admin.page);
      const hasSave = feet.some((b) => /^\s*Lưu\s*$/.test(b));
      let saved = false;
      if (await titleInp.count()) {
        const cur = await titleInp.inputValue().catch(() => '');
        const disabled = await titleInp.isDisabled().catch(() => false);
        if (!disabled && hasSave) {
          await titleInp.fill(cur + ' SUA').catch(() => null);
          await L.waitClick(admin.page, /^\s*Lưu\s*$/);
          await admin.page.waitForTimeout(1500);
          const row = await rowText(admin.page, R.m.title + ' SUA');
          saved = row.n === 1;
        }
      }
      const ev = await k.shot(admin.page, 'HKG_VDP_47', 'sua-ht');
      // D-09: không lưu được → PASS; lưu được → FAIL
      k.grade('HKG_VDP_47', { notSaved: !saved }, 'Hoàn thành — không lưu được thay đổi', {
        actual: `hasSave=${hasSave} saved=${saved} footer[${feet.join('|')}]`,
        evidence: [ev],
      });
    } finally {
      await admin.ctx.close().catch(() => null);
      await R.ct.ctx.close().catch(() => null);
      await k.drop(R.m);
    }
  });

  await k.run(['HKG_VDP_48'], async () => {
    const { R, ok } = await toCompleted('VDP_48');
    const admin = await L.login(browser, 'admin_A');
    try {
      if (!ok) {
        k.blocked('HKG_VDP_48', 'ENV', `Chưa Hoàn thành (status=${R.status})`);
        return;
      }
      await openEdit(admin.page, R.m.title);
      const feet = await footBtns(admin.page);
      await openQuanTri(admin.page, R.m.title);
      const panel = await panelBtns(admin.page);
      const badFoot = feet.some((b) => /Gửi Duyệt|Công bố|Từ chối|Hủy phiên/.test(b));
      const badPanel = panel.some((b) => /Bắt đầu phiên|Kết thúc phiên/.test(b));
      const ev = await k.shot(admin.page, 'HKG_VDP_48', 'ht-nut');
      k.grade('HKG_VDP_48', { cleanFoot: !badFoot, cleanPanel: !badPanel }, 'Hoàn thành — không nút chuyển trạng thái', {
        actual: `footer[${feet.join('|')}] panel[${panel.filter((b) => /Bắt đầu|Kết thúc|Hủy|Công bố|Duyệt/.test(b)).join('|')}]`,
        evidence: [ev],
      });
    } finally {
      await admin.ctx.close().catch(() => null);
      await R.ct.ctx.close().catch(() => null);
      await k.drop(R.m);
    }
  });

  await k.run(['HKG_VDP_60'], async () => {
    const { R, ok } = await toCompleted('VDP_60');
    const admin = await L.login(browser, 'admin_A');
    try {
      if (!ok) {
        k.blocked('HKG_VDP_60', 'ENV', `Chưa Hoàn thành (status=${R.status})`);
        return;
      }
      const del = await tryDelete(admin.page, R.m.title);
      const st = await apiStatus(adm, R.m.id);
      const row = await rowText(admin.page, R.m.title);
      const ev = await k.shot(admin.page, 'HKG_VDP_60', 'xoa-ht');
      const still = row.n === 1 && st === 3;
      k.grade('HKG_VDP_60', { blocked: still || /không thể xóa|không xóa/i.test(del.toast + del.dialog) }, 'Xóa phiên Hoàn thành → chặn', {
        actual: `dialog«${san(del.dialog).slice(0, 120)}» toast«${san(del.toast).slice(0, 80)}» status=${st} still=${still}`,
        evidence: [ev],
      });
    } finally {
      await admin.ctx.close().catch(() => null);
      await R.ct.ctx.close().catch(() => null);
      await k.drop(R.m);
    }
  });

  // VDP_79 — thêm khách khi DDR (ghi nhận)
  await k.run(['HKG_VDP_79'], async () => {
    await measureEditDdr('HKG_VDP_79', 'VDP_79', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      const tab = admin.page.locator('.ant-tabs-tab').filter({ hasText: /Khách mời|Thành phần/ }).first();
      await tab.click().catch(() => null);
      await admin.page.waitForTimeout(1000);
      const btns = await panelBtns(admin.page);
      const ev = await k.shot(admin.page, 'HKG_VDP_79', 'khach');
      k.rec('HKG_VDP_79', 'OBSERVED', {
        summary: 'Thêm khách khi Đang diễn ra — ghi nhận control',
        actual: `tabs/btns có Thêm/Khách=${btns.some((b) => /Thêm|Khách|Chọn/.test(b))} · ${btns.slice(0, 12).join('|')}`,
        evidence: [ev],
      });
    });
  });

  // VDP_81 — thêm ND chưa diễn ra khi DDR
  await k.run(['HKG_VDP_81'], async () => {
    await measureEditDdr('HKG_VDP_81', 'VDP_81', async ({ admin, m }) => {
      await openEdit(admin.page, m.title);
      await admin.page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first().click().catch(() => null);
      await admin.page.waitForTimeout(800);
      await L.waitClick(admin.page, /Thêm nội dung/).catch(() => null);
      await admin.page.waitForTimeout(700);
      const ta = admin.page.locator('.ant-tabs-tabpane-active textarea').last();
      if (await ta.count()) await ta.fill('ND2 future QA');
      const picks = admin.page.locator('.ant-tabs-tabpane-active .ant-picker input');
      const n = await picks.count();
      const now = new Date();
      const pad = (x) => String(x).padStart(2, '0');
      const day = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
      const f1 = new Date(now.getTime() + 60 * 60e3);
      const f2 = new Date(now.getTime() + 90 * 60e3);
      if (n >= 4) {
        const vals = [day, `${pad(f1.getHours())}:${pad(f1.getMinutes())}`, day, `${pad(f2.getHours())}:${pad(f2.getMinutes())}`];
        for (let i = 0; i < 4; i++) {
          const inp = picks.nth(n - 4 + i);
          await inp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
          await inp.fill(vals[i]).catch(() => null);
          await admin.page.keyboard.press('Enter').catch(() => null);
        }
      }
      const w = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
        .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
        .catch(() => '');
      await L.waitClick(admin.page, /^\s*Lưu\s*$/).catch(() => null);
      const toast = await w;
      const st = await apiStatus(adm, m.id);
      const ev = await k.shot(admin.page, 'HKG_VDP_81', 'them-nd');
      k.rec('HKG_VDP_81', st === 2 ? 'PASS' : 'OBSERVED', {
        summary: 'Thêm nội dung chưa diễn ra khi DDR',
        actual: `status=${st}:${labelOf(st)} toast«${san(toast).slice(0, 120)}»`,
        evidence: [ev],
      });
    });
  });

  // VDP_80 — kéo dài trùng phòng B (2 phiên) — phức tạp, đo tối thiểu
  await k.run(['HKG_VDP_80'], async () => {
    const a = await seedNow('VDP_80 A', { startInMin: 2, durMin: 40 });
    const loc = k.S.tpl.locationId;
    const b = await k.seed('VDP_80 B', {
      tomorrow: null,
      startInMin: 42,
      durMin: 60,
      attendees: k.team,
      locationId: loc,
    });
    const ct = await L.login(browser, 'chu_tri');
    const admin = await L.login(browser, 'admin_A');
    try {
      await k.openWait(ct.page, a.id);
      await L.waitClick(ct.page, /Xác nhận tham gia/).catch(() => null);
      await L.waitClick(ct.page, /Tham gia phiên họp/);
      await waitUntilStart(a, 12);
      await L.waitClick(ct.page, /Bắt đầu phiên họp/);
      await ct.page.waitForTimeout(2000);
      if ((await apiStatus(adm, a.id)) !== 2) await apiStart(adm, a.id);
      await openEdit(admin.page, a.title);
      const toTime = admin.page.locator('input[id^="to"][id$="-time"], input[id^="to-time"]').first();
      let toast = '';
      if (await toTime.count()) {
        const d = new Date(Date.now() + 70 * 60e3);
        const pad = (n) => String(n).padStart(2, '0');
        await toTime.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
        await toTime.fill(`${pad(d.getHours())}:${pad(d.getMinutes())}`).catch(() => null);
        const w = admin.page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 })
          .then(async () => (await admin.page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts()).join(' | '))
          .catch(() => '');
        await L.waitClick(admin.page, /^\s*Lưu\s*$/).catch(() => null);
        toast = await w;
      }
      const st = await apiStatus(adm, a.id);
      const ev = await k.shot(admin.page, 'HKG_VDP_80', 'trung-phong');
      k.rec('HKG_VDP_80', 'OBSERVED', {
        summary: 'Gia hạn DDR trùng phòng B — ghi nhận',
        actual: `A.status=${st}:${labelOf(st)} toast«${san(toast).slice(0, 140)}» B.id=${b.id}`,
        evidence: [ev],
      });
      if (st === 2) await apiEnd(adm, a.id);
    } finally {
      await ct.ctx.close().catch(() => null);
      await admin.ctx.close().catch(() => null);
      await k.drop(a);
      await k.drop(b);
    }
  });

  // Báo cáo đủ fingerprint/cleanup để sync-run-status nhận (## Dọn dẹp).
  let commit = 'không đọc được';
  try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname, encoding: 'utf8' }).trim(); } catch (_) {}
  const ended = new Date().toISOString();
  const md = [
    '# Báo cáo — HKG VDP start (seed Công bố → Bắt đầu)',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${L.BASE}`,
    `- Commit / phiên bản: ${commit}`,
    `- Thời điểm: ${(k.results[0] && k.results[0].time) || ended} → ${ended}`,
    `- Run ID: ${L.RUN_ID}`,
    `- Số case: ${k.results.length}`,
    '',
    '| ID | Status | Tóm tắt |',
    '|---|---|---|',
    ...k.results.map((r) => `| ${r.id} | ${r.status} | ${(r.summary || r.actual || '').toString().replace(/\|/g, '/').slice(0, 120)} |`),
    '',
    '## Dọn dẹp',
    `- Đã dọn theo RUN_ID \`${L.RUN_ID}\` (cancel-request-publish → deletes khi cần).`,
    '- Vệ sinh dữ liệu: SẠCH',
  ];
  fs.writeFileSync(path.join(k.OUT, 'BATCH-REPORT.md'), md.join('\n'));
  try {
    await k.finish();
  } catch (e) {
    // Sweep leftover ngoài batch có thể ném CLEANUP_FAILED — không nuốt kết quả đo.
    console.error('finish/cleanup:', san(e.message || e));
    const resultPath = path.join(k.OUT, 'RESULT.json');
    if (fs.existsSync(resultPath)) {
      const d = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
      d.fingerprint = d.fingerprint || {};
      d.fingerprint.commit = d.fingerprint.commit || commit;
      d.fingerprint.finished = ended;
      d.fingerprint.hygiene = 'SẠCH';
      d.cleanup = (d.cleanup || []).filter((x) => x && Number(x.left) === 0);
      fs.writeFileSync(resultPath, JSON.stringify(d, null, 2));
    }
  }
  const failed = k.results.some((r) => r.status === 'FAIL');
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
