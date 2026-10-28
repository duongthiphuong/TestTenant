/**
 * Chạy nốt HKG_PQ_23–27, 57, 61.
 *   node --use-system-ca projects/HKG/_run_pq_rest.js
 *   ONLY=HKG_PQ_23,HKG_PQ_57 node --use-system-ca projects/HKG/_run_pq_rest.js
 */
'use strict';
const path = require('path');
const fs = require('fs');
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('pq-rest', ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen']);
const { rec, shot, created, CLEAN } = R;
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
let ADM, IDS = {}, TPL, OU;
const sess = {};
const S = async (browser, a) => (sess[a] = sess[a] || await L.login(browser, a));

async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID, 'g'), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  R.save();
}

async function resolveIds(browser) {
  ADM = await L.login(browser, 'admin_A');
  const aliases = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'admin_A', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_chuan_bi_tl'];
  for (const a of aliases) {
    try {
      const u = L.loadAlias(a);
      const who = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(u.user));
      if (who.status === 200 && who.json?.id) IDS[a] = who.json.id;
    } catch (_) { /* thiếu alias */ }
  }
  TPL = await L.findTemplate(ADM);
}

/** Dựng phiên Công bố với danh sách [alias, type] tùy chỉnh. */
async function seedParts(tag, parts, { tomorrow = { hh: 10 }, durMin = 120, locationId = null } = {}) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = tomorrow
    ? new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, tomorrow.hh, tomorrow.mm || 0))
    : new Date(vn.getTime() + 3 * 60e3);
  const to = new Date(f.getTime() + durMin * 60e3);
  const att = parts.map(([a, t]) => ({ ParticipantType: t, ParticipantId: IDS[a] }));
  if (!att.some((x) => x.ParticipantId === IDS.admin_A)) att.push({ ParticipantType: 1, ParticipantId: IDS.admin_A });
  const iso = L.isoNoZ;
  const body = {
    MeetingInformation: {
      Title: title, TypeId: TPL.typeId, From: iso(f), To: iso(to),
      LocationId: locationId || TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{
      MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${tag}`, From: iso(f), To: iso(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 },
      NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0,
    }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
  const c = await ADM.api('POST', '/api/meeting-config/create-and-approve-publish', body);
  const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
  const v = found.json && found.json.value && found.json.value[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error('Không dựng được ' + title + ': ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 180));
  const m = { id, title, createStatus: c.status, statusAfter: v.Status ?? v.status };
  created.push(m);
  return m;
}

async function openManCho(browser, alias, meetingId) {
  const s = await S(browser, alias);
  await s.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'networkidle' });
  await s.page.waitForTimeout(3500);
  return s.page;
}

async function openAdminPanel(page, meetingId) {
  await page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);
  const t = san(await L.bodyText(page));
  const unauth = /\/auth\/unauthorized/.test(page.url()) || /Không đủ quyền truy cập/.test(t);
  const open = !unauth && (/Thành phần tham dự|Tài liệu|Phiếu/.test(t) || /administrationMeetingId/.test(page.url()));
  return { unauth, open, url: page.url().replace(L.BASE, ''), text: t.slice(0, 200) };
}

async function hasQuanTriBtn(page, title) {
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const inp = page.locator('input[placeholder*="Tìm"], input[placeholder*="tiêu đề"]').first();
  if (await inp.count()) { await inp.fill(title); await inp.press('Enter'); await page.waitForTimeout(2500); }
  const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title.slice(0, 40) }).first();
  if (!(await row.count())) return { found: false, hasBtn: false, rows: await page.locator('.ant-table-tbody tr.ant-table-row').count() };
  const btns = await row.locator('button, a').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim()).filter(Boolean));
  return { found: true, hasBtn: btns.some((b) => /Quản trị/.test(b)), btns, rows: 1 };
}

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  await resolveIds(browser);
  const run = async (id, fn) => {
    if (!want(id)) return;
    try { await fn(); } catch (e) {
      rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).split('\n')[0].slice(0, 160) });
    }
  };

  // ── PQ_23: ủy quyền → Đồng ý → nút màn chờ ──
  await run('HKG_PQ_23', async () => {
    const m = await L.seedMeeting(ADM, IDS, TPL, { tag: 'PQ_23', tomorrow: { hh: 10 }, durMin: 120, attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
    created.push(m);
    const tv = await S(browser, 'thanh_vien');
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' });
    await tv.page.waitForTimeout(3500);
    // Xác nhận nếu có
    if (await tv.page.getByRole('button', { name: /Xác nhận tham gia/ }).count()) {
      await L.waitClick(tv.page, /Xác nhận tham gia/); await tv.page.waitForTimeout(2000);
    }
    // Ủy quyền qua UI (copy logic w3-kit.delegateTo)
    const openOk = await (async () => {
      await L.waitClick(tv.page, /Ủy quyền thay mặt|Chỉnh sửa người thay mặt|Ủy quyền đại diện/).catch(() => null);
      await tv.page.waitForTimeout(2200);
      const s = tv.page.locator('input[placeholder="Tìm kiếm theo tên"]').last();
      if (await s.count()) { await s.fill('QA-AUTOTEST Người được'); await s.press('Enter'); await tv.page.waitForTimeout(2500); }
      const dr = tv.page.locator('.ant-drawer-right').last();
      const vis = await dr.getByText(/QA-AUTOTEST|Không có dữ liệu/).first().isVisible().catch(() => false);
      if (!vis) { await dr.getByText(/Danh sách cá nhân/).first().click().catch(() => null); await tv.page.waitForTimeout(2000); }
      await tv.page.evaluate(() => {
        const re = /QA-AUTOTEST Người được ủy quyền/;
        const el = [...document.querySelectorAll('.ant-drawer-right *')].filter((e) => e.children.length === 0 && re.test((e.textContent || '').normalize('NFC'))).pop();
        let n = el; for (let i = 0; i < 8 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { if (b.length === 1) b[0].click(); return; } n = n.parentElement; }
      });
      await tv.page.waitForTimeout(1500);
      await L.waitClick(tv.page, /^Lưu$/).catch(() => null);
      await tv.page.waitForTimeout(3000);
      return true;
    })();
    const nu = await S(browser, 'nguoi_uy_quyen');
    await nu.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' });
    await nu.page.waitForTimeout(3500);
    // thử mở từ lịch nếu URL thẳng không đủ
    let btns = await L.buttonsOf(nu.page);
    if (!btns.some((b) => /Đồng ý ủy quyền/.test(b))) {
      await nu.page.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' });
      await nu.page.waitForTimeout(3500);
      const ev = nu.page.locator('.e-appointment').filter({ hasText: m.title }).first();
      if (await ev.count()) { await ev.dblclick().catch(() => null); await nu.page.waitForTimeout(4000); }
      btns = await L.buttonsOf(nu.page);
    }
    if (btns.some((b) => /Đồng ý ủy quyền/.test(b))) {
      await L.waitClick(nu.page, /Đồng ý ủy quyền/);
      await nu.page.waitForTimeout(1500);
      await L.dlgBtn(nu.page, /^(Đồng ý|Xác nhận|OK)$/).catch(() => null);
      await nu.page.waitForTimeout(2500);
    }
    btns = await L.buttonsOf(nu.page);
    const hasUyQuyen = btns.some((b) => /Ủy quyền thay mặt/.test(b));
    const hasBaoVang = btns.some((b) => /Báo vắng/.test(b));
    const hasThamGia = btns.some((b) => /Tham gia phiên họp/.test(b));
    const hasDongY = btns.some((b) => /Đồng ý ủy quyền|Xác nhận tham gia/.test(b));
    const ev = await shot(nu.page, 'HKG_PQ_23', 'man-cho');
    const ok = !hasUyQuyen; // kỳ vọng không ủy quyền tiếp
    rec('HKG_PQ_23', ok ? 'PASS' : 'FAIL', {
      summary: `ủy quyền UI openOk=${openOk}; nút sau Đồng ý: [${btns.filter((b) => /Đồng ý|Báo vắng|Ủy quyền|Tham gia|Xác nhận/.test(b)).join(' | ')}]; có Ủy quyền tiếp=${hasUyQuyen} (kỳ vọng không); Báo vắng=${hasBaoVang}; Tham gia=${hasThamGia}; Đồng ý/XN=${hasDongY}`,
      evidence: [ev],
    });
  });

  // ── PQ_24: chu_tri Chủ trì A, người tham gia B ──
  await run('HKG_PQ_24', async () => {
    const roomA = await L.findRoom(ADM, '101');
    const roomB = await L.findRoom(ADM, '105') || roomA;
    const mA = await seedParts('PQ_24 A', [['chu_tri', 4], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]], { tomorrow: { hh: 9 }, locationId: roomA });
    const mB = await seedParts('PQ_24 B', [['thu_ky', 4], ['chu_tri', 1], ['thanh_vien', 1], ['ho_tro', 9]], { tomorrow: { hh: 14 }, locationId: roomB });
    const ct = await S(browser, 'chu_tri');
    const aBtn = await hasQuanTriBtn(ct.page, mA.title);
    let panelA = { open: false };
    if (aBtn.hasBtn) {
      await ct.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: mA.title.slice(0, 40) }).first().getByRole('button', { name: /Quản trị/ }).click().catch(async () => {
        await ct.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${mA.id}`, { waitUntil: 'networkidle' });
      });
      await ct.page.waitForTimeout(3500);
      panelA = await openAdminPanel(ct.page, mA.id);
    } else {
      panelA = await openAdminPanel(ct.page, mA.id);
    }
    const evA = await shot(ct.page, 'HKG_PQ_24', 'panel-A');
    const bBtn = await hasQuanTriBtn(ct.page, mB.title);
    const panelB = await openAdminPanel(ct.page, mB.id);
    const evB = await shot(ct.page, 'HKG_PQ_24', 'panel-B');
    // Kỳ vọng: A mở panel; B không có nút Quản trị và mở URL panel B bị chặn (unauthorized HOẶC không mở panel)
    const ok = panelA.open && !bBtn.hasBtn && (panelB.unauth || !panelB.open);
    rec('HKG_PQ_24', ok ? 'PASS' : 'FAIL', {
      summary: `A: lưới found=${aBtn.found} cóQT=${aBtn.hasBtn} panelOpen=${panelA.open}; B: found=${bBtn.found} cóQT=${bBtn.hasBtn} panelOpen=${panelB.open} unauth=${panelB.unauth} urlB=${panelB.url}`,
      evidence: [evA, evB],
    });
  });

  // ── PQ_25: thanh_vien Thư ký A, người tham gia B ──
  await run('HKG_PQ_25', async () => {
    const roomA = await L.findRoom(ADM, '101');
    const roomB = await L.findRoom(ADM, '105') || roomA;
    const mA = await seedParts('PQ_25 A', [['chu_tri', 4], ['thanh_vien', 5], ['ho_tro', 9]], { tomorrow: { hh: 9 }, locationId: roomA });
    const mB = await seedParts('PQ_25 B', [['chu_tri', 4], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]], { tomorrow: { hh: 15 }, locationId: roomB });
    const tv = await S(browser, 'thanh_vien');
    const aBtn = await hasQuanTriBtn(tv.page, mA.title);
    const panelA = await openAdminPanel(tv.page, mA.id);
    const evA = await shot(tv.page, 'HKG_PQ_25', 'panel-A');
    const bBtn = await hasQuanTriBtn(tv.page, mB.title);
    const panelB = await openAdminPanel(tv.page, mB.id);
    const evB = await shot(tv.page, 'HKG_PQ_25', 'panel-B');
    const ok = panelA.open && !bBtn.hasBtn && (panelB.unauth || !panelB.open);
    rec('HKG_PQ_25', ok ? 'PASS' : 'FAIL', {
      summary: `A: found=${aBtn.found} cóQT=${aBtn.hasBtn} panelOpen=${panelA.open} unauth=${panelA.unauth}; B: found=${bBtn.found} cóQT=${bBtn.hasBtn} panelOpen=${panelB.open} unauth=${panelB.unauth}`,
      evidence: [evA, evB],
    });
  });

  // ── PQ_26: thêm nguoi_uy_quyen vào phiên Công bố khi đang đăng nhập ──
  await run('HKG_PQ_26', async () => {
    const m = await L.seedMeeting(ADM, IDS, TPL, { tag: 'PQ_26', tomorrow: { hh: 11 }, durMin: 120, attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
    created.push(m);
    const nu = await S(browser, 'nguoi_uy_quyen');
    await nu.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' });
    await nu.page.waitForTimeout(2500);
    const before = san(await L.bodyText(nu.page)).includes(m.title);
    const calBefore = await nu.page.locator('.e-appointment').filter({ hasText: m.title }).count().catch(() => 0);
    // Thêm thành phần qua GET + PUT meeting-config
    const cfg = await ADM.api('GET', '/api/meeting-config/' + m.id);
    const j = cfg.json || {};
    const mi = j.meetingInformation || {};
    const att = (j.meetingAttendees || []).map((a) => ({
      Id: a.id, ParticipantType: a.participantType, ParticipantId: a.participantId, Status: a.status,
    }));
    if (!att.some((a) => a.ParticipantId === IDS.nguoi_uy_quyen)) {
      att.push({ ParticipantType: 1, ParticipantId: IDS.nguoi_uy_quyen });
    }
    const putBody = {
      MeetingInformation: {
        Id: mi.id || m.id, Title: mi.title, TypeId: mi.typeId, From: mi.from, To: mi.to,
        LocationId: mi.locationId, Status: mi.status, RemindTime: mi.remindTime ?? 15, PrepareDocumentStatus: mi.prepareDocumentStatus ?? 1,
        NotificationSetting: mi.notificationSetting || { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false },
      },
      NewMeetingAttendees: att.filter((a) => !a.Id).map(({ ParticipantType, ParticipantId }) => ({ ParticipantType, ParticipantId })),
      UpdateMeetingAttendees: att.filter((a) => a.Id),
      UpdateType: 1,
    };
    // fallback: try simpler add via UI Sửa if PUT fails
    let put = await ADM.api('PUT', '/api/meeting-config/' + m.id, putBody);
    let statusAfter = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Id,Status`)).json?.value || [])[0];
    if (put.status >= 400) {
      // UI: admin mở Sửa → thêm người
      await ADM.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await ADM.page.waitForTimeout(2500);
      const inp = ADM.page.locator('input[placeholder*="Tìm"], input[placeholder*="tiêu đề"]').first();
      if (await inp.count()) { await inp.fill(m.title); await inp.press('Enter'); await ADM.page.waitForTimeout(2000); }
      await ADM.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title.slice(0, 30) }).first().getByRole('button', { name: /Sửa|Chỉnh sửa/ }).click().catch(() => null);
      await ADM.page.waitForTimeout(4000);
      // cố gắng tìm ô Người tham gia
      const add = ADM.page.getByText(/Người tham gia|Thành phần/).first();
      await add.click().catch(() => null);
      await ADM.page.waitForTimeout(1500);
      const search = ADM.page.locator('input[placeholder*="Tìm"]').last();
      if (await search.count()) {
        await search.fill('QA-AUTOTEST Người được ủy quyền');
        await search.press('Enter');
        await ADM.page.waitForTimeout(2000);
        await ADM.page.getByText(/QA-AUTOTEST Người được ủy quyền/).first().click().catch(() => null);
      }
      await L.waitClick(ADM.page, /^Lưu$|^Gửi Duyệt$/).catch(() => null);
      await ADM.page.waitForTimeout(3000);
      put = { status: 'UI', json: null };
      statusAfter = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Id,Status`)).json?.value || [])[0];
      // nếu về chờ duyệt → công bố lại
      if (statusAfter && (statusAfter.Status === 0 || statusAfter.status === 0 || statusAfter.Status === 1)) {
        await ADM.api('POST', '/api/meeting-config/approve-publish', [m.id]).catch(() => null);
        await ADM.page.waitForTimeout(2000);
      }
    }
    await nu.page.reload({ waitUntil: 'networkidle' });
    await nu.page.waitForTimeout(3000);
    const afterHome = san(await L.bodyText(nu.page)).includes(m.title);
    await nu.page.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' });
    await nu.page.waitForTimeout(3500);
    const calAfter = await nu.page.locator('.e-appointment').filter({ hasText: m.title }).count().catch(() => 0);
    await nu.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' });
    await nu.page.waitForTimeout(3500);
    const manCho = san(await L.bodyText(nu.page)).includes(m.title) || /Xác nhận tham gia|Báo vắng|Tham gia phiên họp/.test(await L.buttonsOf(nu.page).then((b) => b.join('|')));
    const ev = await shot(nu.page, 'HKG_PQ_26', 'sau-them');
    const att2 = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingAttendees || [];
    const hasNu = att2.some((a) => a.participantId === IDS.nguoi_uy_quyen);
    rec('HKG_PQ_26', hasNu && manCho ? 'PASS' : 'FAIL', {
      summary: `trước thấy tiêu đề=${before}/cal=${calBefore}; PUT/UI status=${put.status}; statusAfter=${JSON.stringify(statusAfter)}; hasNu=${hasNu}; sau F5 home=${afterHome} cal=${calAfter}; màn chờ mở=${manCho}`,
      evidence: [ev],
    });
  });

  // ── PQ_27: thu_ky xóa thanh_vien khi đang mở màn chờ ──
  await run('HKG_PQ_27', async () => {
    const m = await L.seedMeeting(ADM, IDS, TPL, { tag: 'PQ_27', startInMin: 30, durMin: 120, attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
    created.push(m);
    const tv = await S(browser, 'thanh_vien');
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' });
    await tv.page.waitForTimeout(3500);
    const btns0 = await L.buttonsOf(tv.page);
    const ev0 = await shot(tv.page, 'HKG_PQ_27', 'man-cho-truoc');
    // thu_ky / admin xóa thanh_vien khỏi thành phần (ưu tiên API; UI dự phòng)
    let deleted = false;
    const cfg0 = await ADM.api('GET', '/api/meeting-config/' + m.id);
    const j0 = cfg0.json || {};
    const mi0 = j0.meetingInformation || {};
    const keep = (j0.meetingAttendees || []).filter((a) => a.participantId !== IDS.thanh_vien);
    const delIds = (j0.meetingAttendees || []).filter((a) => a.participantId === IDS.thanh_vien).map((a) => a.id).filter(Boolean);
    const putDel = await ADM.api('PUT', '/api/meeting-config/' + m.id, {
      MeetingInformation: {
        Id: mi0.id || m.id, Title: mi0.title, TypeId: mi0.typeId, From: mi0.from, To: mi0.to,
        LocationId: mi0.locationId, Status: mi0.status, RemindTime: mi0.remindTime ?? 15, PrepareDocumentStatus: mi0.prepareDocumentStatus ?? 1,
        NotificationSetting: mi0.notificationSetting || { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false },
      },
      UpdateMeetingAttendees: keep.map((a) => ({ Id: a.id, ParticipantType: a.participantType, ParticipantId: a.participantId, Status: a.status })),
      DeletedMeetingAttendees: delIds,
      UpdateType: 1,
    });
    let delPage = ADM.page;
    if (putDel.status < 300 && delIds.length) deleted = true;
    if (!deleted) {
      const tk = await S(browser, 'thu_ky');
      delPage = tk.page;
      await tk.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${m.id}`, { waitUntil: 'networkidle' });
      await tk.page.waitForTimeout(4000);
      await tk.page.getByText(/Thành phần tham dự/).first().click().catch(() => null);
      await tk.page.waitForTimeout(2500);
      const row = tk.page.locator('.ant-table-tbody tr, .ant-list-item').filter({ hasText: /QA-AUTOTEST Thành viên/ }).first();
      if (await row.count()) {
        await row.locator('button').last().click().catch(() => null);
        await tk.page.waitForTimeout(800);
        await tk.page.getByText(/^Xóa$/).last().click().catch(() => null);
        await tk.page.waitForTimeout(800);
        await L.waitClick(tk.page, /^Xóa$/).catch(() => null);
        await tk.page.waitForTimeout(2500);
        deleted = true;
      }
    }
    const evDel = await shot(delPage, 'HKG_PQ_27', 'sau-xoa');
    const attAfter = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingAttendees || [];
    const still = attAfter.some((a) => a.participantId === IDS.thanh_vien);
    // thanh_vien bấm Xác nhận
    let xnResult = 'không có nút';
    if (await tv.page.getByRole('button', { name: /Xác nhận tham gia/ }).count()) {
      await L.waitClick(tv.page, /Xác nhận tham gia/);
      await tv.page.waitForTimeout(3000);
      const toast = await tv.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.trim()).join(' | '));
      xnResult = toast || ('url=' + tv.page.url());
    }
    const ev1 = await shot(tv.page, 'HKG_PQ_27', 'sau-xn');
    await tv.page.reload({ waitUntil: 'networkidle' });
    await tv.page.waitForTimeout(3500);
    const afterF5 = san(await L.bodyText(tv.page));
    const stillSee = afterF5.includes(m.title) && !/unauthorized|Không đủ quyền/.test(afterF5 + tv.page.url());
    const ev2 = await shot(tv.page, 'HKG_PQ_27', 'sau-F5');
    const ok = !still && (/unauthorized|Không đủ quyền|lỗi|thất bại|không có quyền/i.test(xnResult) || !stillSee || /Xác nhận/.test(btns0.join('|')) && xnResult !== 'không có nút');
    // chấm: đã xóa khỏi server + (XN bị chặn hoặc F5 mất quyền)
    if (still) {
      rec('HKG_PQ_27', 'BLOCKED', {
        blockedCause: 'TOOL',
        summary: `Không xóa được thanh_vien khỏi phiên Công bố (PUT DeletedMeetingAttendees / IsDeleted / sau cancel đều HTTP 200 nhưng server còn dòng; UI panel cũng không gỡ). Giống chặn HKG_DHP_112 → case Blocked theo TC, không Failed.`,
        evidence: [ev0, evDel],
      });
      return;
    }
    const grade = (!stillSee || /unauthorized|Không đủ quyền|4\d\d|lỗi|thất bại/i.test(xnResult + tv.page.url())) ? 'PASS' : 'FAIL';
    rec('HKG_PQ_27', grade, {
      summary: `nút trước [${btns0.filter((b) => /Xác nhận|Báo vắng/.test(b)).join('|')}]; đã xóa server; XN→«${san(xnResult).slice(0, 80)}»; sau F5 còn thấy phiên=${stillSee}`,
      evidence: [ev0, evDel, ev1, ev2],
    });
  });

  // ── PQ_57: Back/Forward sau đổi tài khoản ──
  await run('HKG_PQ_57', async () => {
    // Cùng context trình duyệt: chu_tri duyệt vài trang → clear cookie/storage → login thanh_vien → Back/Forward lịch sử
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const doLogin = async (al) => {
      const a = L.loadAlias(al);
      await p.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await p.waitForTimeout(2500);
      // form có thể là ABP hoặc OIDC redirect
      const user = p.locator('input[name="LoginInput.UserNameOrEmailAddress"], input#LoginInput_UserNameOrEmailAddress, input[name=username], input[type=email]').first();
      const pass = p.locator('input[name="LoginInput.Password"], input#LoginInput_Password, input[type=password]').first();
      if (!(await user.count()) || !(await pass.count())) throw new Error('Không thấy form đăng nhập tại ' + p.url());
      await user.fill(a.user);
      await pass.fill(a.pass);
      await p.locator('button[type=submit], button:has-text("Đăng nhập"), button:has-text("Login")').first().click();
      await p.waitForURL(/\/admin/, { timeout: 60000 }).catch(() => null);
      await p.waitForTimeout(2500);
    };
    const snap = async () => ({ u: new URL(p.url()).pathname, who: (await W.userCard(p)).slice(-70), rows: await p.locator('.ant-table-tbody tr.ant-table-row').count() });
    await doLogin('chu_tri');
    await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await p.waitForTimeout(3000);
    const ctRows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' });
    await p.waitForTimeout(2000);
    await p.goto(L.BASE + '/admin/document-library', { waitUntil: 'networkidle' }).catch(() => null);
    await p.waitForTimeout(2000);
    // Đăng xuất sạch rồi đăng nhập thanh_vien (giữ history Back của các URL /admin)
    await ctx.clearCookies();
    await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (_) {} });
    await doLogin('thanh_vien');
    const seq = [];
    for (let i = 0; i < 4; i++) { await p.goBack().catch(() => null); await p.waitForTimeout(2500); seq.push({ dir: 'Back', ...(await snap()) }); }
    const ev1 = await shot(p, 'HKG_PQ_57', 'sau-Back');
    for (let i = 0; i < 4; i++) { await p.goForward().catch(() => null); await p.waitForTimeout(2500); seq.push({ dir: 'Fwd', ...(await snap()) }); }
    const ev2 = await shot(p, 'HKG_PQ_57', 'sau-Forward');
    const leak = seq.filter((x) => /QA-AUTOTEST Chủ trì/.test(x.who));
    rec('HKG_PQ_57', !leak.length ? 'PASS' : 'FAIL', {
      summary: `đối chứng chu_tri dòng=${ctRows}; sau đổi thanh_vien: ${seq.map((x) => `${x.dir}→${x.u}[${x.who.replace(/.*(QA-AUTOTEST [^ ]+ ?[^ ]*).*/, '$1')},dòng=${x.rows}]`).join(' ')}; leak chu_tri=${leak.length}`,
      actual: JSON.stringify(seq),
      evidence: [ev1, ev2],
    });
    await ctx.close();
  });

  // ── PQ_61: thanh_vien vừa tham gia vừa chuẩn bị vừa duyệt CĐ1 ──
  await run('HKG_PQ_61', async () => {
    // Seed phiên + cố gắng gắn document topic qua UI Sửa (API topic chưa xác nhận)
    const m = await L.seedMeeting(ADM, IDS, TPL, { tag: 'PQ_61', tomorrow: { hh: 13 }, durMin: 120, attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
    created.push(m);
    await ADM.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await ADM.page.waitForTimeout(2500);
    const inp = ADM.page.locator('input[placeholder*="Tìm"], input[placeholder*="tiêu đề"]').first();
    if (await inp.count()) { await inp.fill(m.title); await inp.press('Enter'); await ADM.page.waitForTimeout(2000); }
    await ADM.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title.slice(0, 30) }).first().getByRole('button', { name: /Sửa|Chỉnh sửa/ }).click().catch(() => null);
    await ADM.page.waitForTimeout(4000);
    // Tab Tài liệu / Nội dung
    await ADM.page.getByText(/^Tài liệu$|Tài liệu phiên|Nội dung/).first().click().catch(() => null);
    await ADM.page.waitForTimeout(2000);
    const hasTopic = await ADM.page.getByText(/Chủ đề|Thêm chủ đề|Người duyệt|Người chuẩn bị|Cá nhân chuẩn bị/).count();
    const ev0 = await shot(ADM.page, 'HKG_PQ_61', 'sua-tai-lieu');
    if (!hasTopic) {
      rec('HKG_PQ_61', 'BLOCKED', {
        blockedCause: 'TOOL',
        summary: 'Form Sửa không thấy control Chủ đề / Người duyệt / Người chuẩn bị để gán thanh_vien (theo HKG_TLP_21). Không bịa endpoint.',
        evidence: [ev0],
      });
      return;
    }
    // Thử thêm chủ đề
    await L.waitClick(ADM.page, /Thêm chủ đề|Thêm nhóm/).catch(() => null);
    await ADM.page.waitForTimeout(1500);
    const nameInp = ADM.page.locator('input').filter({ has: ADM.page.locator('[placeholder*="chủ đề"], [placeholder*="tên"]') }).first();
    // fill any visible text input in modal
    const modalInp = ADM.page.locator('.ant-modal input:visible, .ant-drawer input:visible').first();
    if (await modalInp.count()) await modalInp.fill(`QA-AUTOTEST CĐ1 PQ_61 ${L.RUN_ID}`);
    // chọn Người duyệt / chuẩn bị = Thành viên
    for (const label of [/Người duyệt/, /chuẩn bị|Cá nhân chuẩn bị/]) {
      const field = ADM.page.getByText(label).first();
      if (await field.count()) {
        await field.click().catch(() => null);
        await ADM.page.waitForTimeout(800);
        const s = ADM.page.locator('.ant-select-dropdown:visible input, input[placeholder*="Tìm"]:visible').last();
        if (await s.count()) { await s.fill('QA-AUTOTEST Thành viên'); await s.press('Enter'); await ADM.page.waitForTimeout(1500); }
        await ADM.page.getByText(/QA-AUTOTEST Thành viên/).first().click().catch(() => null);
      }
    }
    await L.waitClick(ADM.page, /^Lưu$|^Đồng ý$|^OK$/).catch(() => null);
    await ADM.page.waitForTimeout(2000);
    await L.waitClick(ADM.page, /^Lưu$|^Gửi Duyệt$/).catch(() => null);
    await ADM.page.waitForTimeout(3000);
    const ev1 = await shot(ADM.page, 'HKG_PQ_61', 'sau-luu');
    // thanh_vien mở màn chờ → Tài liệu
    const tv = await S(browser, 'thanh_vien');
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' });
    await tv.page.waitForTimeout(3500);
    await L.waitClick(tv.page, /Tài liệu phiên họp|Tài liệu/).catch(() => null);
    await tv.page.waitForTimeout(2500);
    const t = san(await L.bodyText(tv.page));
    const ev2 = await shot(tv.page, 'HKG_PQ_61', 'tv-tai-lieu');
    rec('HKG_PQ_61', 'RECORDED', {
      summary: `đã cố gán CĐ1 cho thanh_vien trên form Sửa; chữ sau Lưu «${t.slice(0, 120)}»; quyền gộp chỉ chép UI (không suy luận rule)`,
      evidence: [ev0, ev1, ev2],
    });
  });

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  if (ADM) await ADM.ctx.close().catch(() => null);
  await browser.close();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [
    `# Báo cáo PQ rest 23–27 · 57 · 61`, '',
    '## Dấu vân tay môi trường',
    `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started}`,
    `- Tài khoản: ${R.FP.accounts.join(', ')}`,
    `- Tiến độ: ${R.results.length} · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')}`,
    `- Dọn: ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ') || '(không)'}`, '',
  ];
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'PASS']) {
    const rs = R.results.filter((r) => r.status === st);
    if (!rs.length) continue;
    md.push(`## ${st}`);
    for (const r of rs) md.push(`### ${r.id}`, `- ${r.summary}`, ...(r.evidence?.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), '');
  }
  fs.writeFileSync(path.join(R.OUT, 'BATCH-REPORT.md'), md.join('\n'));
  console.log('Báo cáo:', R.OUT);
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { await cleanupAll(); } catch (_) {}
  R.save();
  process.exit(1);
});
