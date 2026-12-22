/**
 * Phase 1.5: chưa xác nhận tham gia → nút chạy/biểu quyết + toast.
 * node --use-system-ca projects/HKG/probe-survey-unconfirmed-similar.js
 */
const fs = require('fs');
const path = require('path');
const L = require('./w5-lib');
const { BASE, RUN_ID, sleep, chromium } = L;

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-survey-unconfirmed-similar-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const TITLE_M = `QA-AUTOTEST SR403S ${RUN_ID} PHIEN`;
const TITLE_S = `QA-AUTOTEST SR403S ${RUN_ID} PHIEU`;
const result = { stamp: STAMP, runId: RUN_ID, titleM: TITLE_M, titleS: TITLE_S, screens: {}, net: [] };
const note = (k, v) => console.log(k + ':', typeof v === 'string' ? v : JSON.stringify(v));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, 'evidence', name + '.png'), fullPage: true }).catch(() => null);

async function toasts(page, ms = 3500) {
  const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const ts = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,.ant-modal-confirm-content,.ant-alert')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
    ts.forEach((x) => seen.add(x)); await sleep(160);
  }
  return [...seen];
}
function watch(page, who) {
  page.on('response', async (r) => {
    if (!/\/api\/survey\/(run|response)/.test(r.url()) && !/survey-response/.test(r.url())) return;
    let body = ''; try { body = (await r.text()).slice(0, 240); } catch (_) {}
    result.net.push({ who, status: r.status(), method: r.request().method(), url: r.url().replace(/^https?:\/\/[^/]+/, ''), body });
  });
}
async function onUi(page) {
  if (!String(page.url() || '').startsWith(BASE)) {
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await sleep(900);
  }
}
async function api(sess, method, url, body) { await onUi(sess.page); return sess.api(method, url, body); }
async function pickPerson(page, form, nth, typed, match) {
  await form.evaluate((el) => { const sc = el.querySelector('.ant-modal-body, .ant-drawer-body') || el; sc.scrollTop = 0; }).catch(() => null);
  const sel = form.locator('.ant-select').nth(nth);
  await sel.scrollIntoViewIfNeeded().catch(() => null);
  await sel.click({ force: true }); await sleep(600);
  await page.keyboard.type(typed, { delay: 30 }); await sleep(1300);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: match }).first();
  if (await opt.count()) await opt.click();
  await sleep(250); await page.keyboard.press('Escape').catch(() => null);
  return ((await sel.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
}
async function rowInfo(page, title) {
  const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  if (!(await row.count())) return null;
  return { text: (await row.innerText()).replace(/\s+/g, ' ').trim(), btns: await row.locator('button,a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean)) };
}
async function openPanel(page, id, title) {
  await page.goto(`${BASE}/admin/meetings?administrationMeetingId=${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(2200);
  const tab = page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /Phiếu/i }).first();
  if (await tab.count()) { await tab.click().catch(() => null); await sleep(1500); }
  return rowInfo(page, title);
}
async function clickNamed(page, title, names) {
  const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  if (!(await row.count())) return { ok: false, reason: 'no-row' };
  for (const name of names) {
    const b = row.locator(`button[aria-label="${name}"], button[title="${name}"]`).first();
    if (await b.count() && await b.isVisible().catch(() => false)) {
      await b.click(); return { ok: true, via: name };
    }
  }
  return { ok: false, reason: 'no-btn' };
}
async function surveyStatus(adm, title) {
  const found = await api(adm, 'GET', `/odata/SurveyList?$top=20&$filter=startswith(content,'QA-AUTOTEST SR403S ${RUN_ID}')&$select=id,content,status`);
  return (((found.json && found.json.value) || []).find((x) => x.content === title) || null);
}
async function openList(page, route, title) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(1500);
  const box = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  if (await box.count()) { await box.fill(''); await box.fill(title); await box.press('Enter'); await sleep(1800); }
  return rowInfo(page, title);
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  let adm, chu, tv, meetId, surveyId;
  try {
    adm = await L.login(browser, 'admin_A'); watch(adm.page, 'admin');
    result.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null);
    const ids = {};
    for (const a of ['admin_A', 'chu_tri', 'thanh_vien']) ids[a] = ((await api(adm, 'GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
    const tpl = await L.findTemplate(adm);
    const vn = new Date(Date.now() + 7 * 3600e3);
    const f = new Date(vn.getTime() + 4 * 60e3); f.setUTCSeconds(0, 0);
    const to = new Date(f.getTime() + 70 * 60e3);
    const rooms = ((await api(adm, 'GET', '/odata/MeetingRooms?$top=40')).json || {}).value || [];
    const busy = await L.occupiedTomorrowSlots(adm, 0);
    let locationId = tpl.locationId;
    for (const r of rooms) {
      const id = r.id || r.Id; if (!id) continue;
      const roomBusy = busy.filter((b) => !b.locationId || String(b.locationId) === String(id));
      if (!L.slotOverlaps(L.vnWallToUtc(f), L.vnWallToUtc(to), roomBusy)) { locationId = id; break; }
    }
    const att = [
      { ParticipantType: 4, ParticipantId: ids.chu_tri },
      { ParticipantType: 1, ParticipantId: ids.admin_A },
      { ParticipantType: 1, ParticipantId: ids.thanh_vien },
    ];
    const created = await api(adm, 'POST', '/api/meeting-config', {
      MeetingInformation: { Title: TITLE_M, TypeId: tpl.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false } },
      NewMeetingContents: [{ MeetingContentInformation: { Title: TITLE_M + ' ND1', From: L.isoNoZ(f), To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att, Order: 0 }],
      NewMeetingAttendees: att, UpdateType: 0,
    });
    meetId = created.json && created.json.id;
    note('draft', meetId);
    const page = adm.page;
    await L.openMeetingEdit(page, { id: meetId, title: TITLE_M });
    await L.clickVotingPlusThenTaoPhieu(page);
    const form = page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Tạo mới phiếu|phiếu lấy ý kiến/i }).last();
    await form.locator('input[maxlength="256"]').first().fill(TITLE_S);
    await form.getByText('Chọn thời gian biểu quyết', { exact: true }).click().catch(() => null); await sleep(300);
    const nums = form.locator('.ant-input-number-input');
    if (await nums.count() >= 2) { await nums.nth(0).fill('1'); await nums.nth(1).fill('0'); }
    result.op = await pickPerson(page, form, 1, 'admin', /admin/i);
    result.voterAdmin = await pickPerson(page, form, 2, 'admin', /admin/i);
    result.voterTv = await pickPerson(page, form, 2, 'QA_TV', /Thành viên|QA_TV|QA-AUTOTEST Thành viên/i);
    await form.locator('textarea').first().fill('QA vấn đề SR403S');
    await form.getByRole('button', { name: /Hoàn thành/ }).last().click(); await sleep(2000);
    if (await form.isVisible().catch(() => false)) { await page.keyboard.press('Escape').catch(() => null); await sleep(400); }
    await page.getByRole('button', { name: /^\s*Lưu nháp\s*$/ }).last().click({ timeout: 12000 }); await sleep(1600);
    const sv = await surveyStatus(adm, TITLE_S);
    surveyId = sv && sv.id;
    note('survey', { sv, op: result.op, voterAdmin: result.voterAdmin, voterTv: result.voterTv });
    if (!surveyId) throw new Error('no survey');

    await page.goto(BASE + `/admin/meetings/${meetId}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(1400);
    await L.waitClick(page, /^\s*Gửi duyệt\s*$/, 8000); await sleep(1200);
    await L.waitClick(page, /^(Đồng ý|Xác nhận|OK|Có)$/, 2000).catch(() => null);
    await page.goto(BASE + `/admin/meetings/${meetId}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(1400);
    await L.waitClick(page, /^\s*Công bố\s*$/, 8000); await sleep(1800);
    await L.waitClick(page, /^(Đồng ý|Xác nhận|OK|Có)$/, 2000).catch(() => null);
    result.meetPub = ((await api(adm, 'GET', '/api/meeting-config/' + meetId)).json || {}).meetingInformation?.status;
    note('published', result.meetPub);

    // 1. admin panel Công bố, chưa xác nhận
    result.screens.adminPanelPub = { row: await openPanel(page, meetId, TITLE_S) };
    await shot(page, '01-admin-panel-cong-bo');
    const net0 = result.net.length;
    result.screens.adminPanelPub.click = await clickNamed(page, TITLE_S, ['Chạy phiếu', 'Play', 'Run']);
    result.screens.adminPanelPub.toast = await toasts(page, 3500);
    result.screens.adminPanelPub.net = result.net.slice(net0);
    result.screens.adminPanelPub.survey = await surveyStatus(adm, TITLE_S);
    await shot(page, '02-admin-panel-cong-bo-sau-bam');
    note('admin-panel-pub', result.screens.adminPanelPub);

    // 2. admin lưới + phiếu của tôi, chưa xác nhận
    result.screens.adminList = { row: await openList(page, '/admin/votings/surveys', TITLE_S) };
    await shot(page, '03-admin-list');
    result.screens.adminMy = { row: await openList(page, '/admin/votings/my', TITLE_S), url: page.url() };
    await shot(page, '04-admin-my');
    note('admin-lists', { list: result.screens.adminList, my: result.screens.adminMy });

    // 3. chu_tri panel, chưa xác nhận
    chu = await L.login(browser, 'chu_tri'); watch(chu.page, 'chu_tri');
    result.screens.chuPanelPub = { row: await openPanel(chu.page, meetId, TITLE_S) };
    await shot(chu.page, '05-chu-panel-cong-bo');
    const net1 = result.net.length;
    result.screens.chuPanelPub.click = await clickNamed(chu.page, TITLE_S, ['Chạy phiếu', 'Play', 'Run']);
    if (result.screens.chuPanelPub.click.ok) result.screens.chuPanelPub.toast = await toasts(chu.page, 3500);
    result.screens.chuPanelPub.net = result.net.slice(net1);
    result.screens.chuPanelPub.survey = await surveyStatus(adm, TITLE_S);
    await shot(chu.page, '06-chu-panel-sau-bam');
    note('chu-panel-pub', result.screens.chuPanelPub);

    const waitMs = Math.max(0, f.getTime() - (Date.now() + 7 * 3600e3) + 8000);
    if (waitMs > 0 && waitMs < 10 * 60e3) { note('wait', waitMs); await sleep(waitMs); }

    // Start: chu_tri phải xác nhận + vào phòng. Admin vẫn CHƯA xác nhận.
    await chu.page.goto(BASE + `/admin/meetings/scheduler?meetingId=${meetId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(2200);
    result.chuConfirmToStart = await L.waitClick(chu.page, /Xác nhận tham gia/, 8000);
    await sleep(700); await L.waitClick(chu.page, /^(Đồng ý|Xác nhận|OK)$/, 2000).catch(() => null);
    await L.waitClick(chu.page, /Tham gia phiên họp/, 10000); await sleep(2200);
    result.started = await L.waitClick(chu.page, /Bắt đầu phiên họp/, 12000); await sleep(2000);
    result.meetStart = ((await api(adm, 'GET', '/api/meeting-config/' + meetId)).json || {}).meetingInformation?.status;
    note('start', { started: result.started, status: result.meetStart, chuConfirm: result.chuConfirmToStart });

    // 4. admin panel sau bắt đầu, admin vẫn chưa xác nhận
    result.screens.adminPanelStart = { row: await openPanel(page, meetId, TITLE_S) };
    await shot(page, '07-admin-panel-sau-bat-dau');
    const net2 = result.net.length;
    result.screens.adminPanelStart.click = await clickNamed(page, TITLE_S, ['Chạy phiếu', 'Play', 'Run']);
    if (result.screens.adminPanelStart.click.ok) result.screens.adminPanelStart.toast = await toasts(page, 3500);
    result.screens.adminPanelStart.net = result.net.slice(net2);
    result.screens.adminPanelStart.survey = await surveyStatus(adm, TITLE_S);
    await shot(page, '08-admin-panel-sau-bat-dau-bam');
    note('admin-panel-start', result.screens.adminPanelStart);

    // 5. admin trong phòng, chưa xác nhận — có vào được không
    await page.goto(BASE + `/admin/meetings/scheduler?meetingId=${meetId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(2000);
    result.screens.adminWaitStart = { buttons: await L.buttonsOf(page), text: (await L.bodyText(page)).slice(0, 280) };
    const joined = await L.waitClick(page, /Tham gia phiên họp/, 5000);
    result.screens.adminRoom = { joined, buttons: await L.buttonsOf(page), text: (await L.bodyText(page)).slice(0, 350) };
    await shot(page, '09-admin-phong-chua-xac-nhan');
    note('admin-room', result.screens.adminRoom);

    // Cho phiếu chạy: admin xác nhận rồi chạy (để đo nhánh biểu quyết)
    await page.goto(BASE + `/admin/meetings/scheduler?meetingId=${meetId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(1800);
    result.adminConfirm = await L.waitClick(page, /Xác nhận tham gia/, 6000);
    await sleep(600); await L.waitClick(page, /^(Đồng ý|Xác nhận|OK)$/, 2000).catch(() => null);
    const stNow = await surveyStatus(adm, TITLE_S);
    if (stNow && stNow.status === 'Active') {
      await openPanel(page, meetId, TITLE_S);
      result.adminRunAfterConfirm = await clickNamed(page, TITLE_S, ['Chạy phiếu', 'Play', 'Run']);
      await sleep(1500);
    }
    result.surveyRunning = await surveyStatus(adm, TITLE_S);
    note('survey-running', result.surveyRunning);

    // 6. thanh_vien chưa xác nhận: màn chờ + phiếu của tôi
    tv = await L.login(browser, 'thanh_vien'); watch(tv.page, 'thanh_vien');
    await tv.page.goto(BASE + `/admin/meetings/scheduler?meetingId=${meetId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(2200);
    result.screens.tvWait = { buttons: await L.buttonsOf(tv.page), text: (await L.bodyText(tv.page)).slice(0, 400) };
    await shot(tv.page, '10-tv-man-cho');
    const voteWait = tv.page.locator('button, a').filter({ hasText: /Tham gia biểu quyết|Biểu quyết|Chạy phiếu/i }).first();
    result.screens.tvWait.voteVisible = await voteWait.count() && await voteWait.isVisible().catch(() => false);
    if (result.screens.tvWait.voteVisible) {
      const net3 = result.net.length;
      await voteWait.click().catch(() => null);
      result.screens.tvWait.toast = await toasts(tv.page, 3000);
      result.screens.tvWait.net = result.net.slice(net3);
    }
    result.screens.tvMy = { row: await openList(tv.page, '/admin/votings/my', TITLE_S), url: tv.page.url() };
    await shot(tv.page, '11-tv-phieu-cua-toi');
    if (result.screens.tvMy.row && (result.screens.tvMy.row.btns || []).some((b) => /Tham gia biểu quyết|Vote/.test(b))) {
      const net4 = result.net.length;
      result.screens.tvMy.click = await clickNamed(tv.page, TITLE_S, ['Tham gia biểu quyết', 'Vote']);
      result.screens.tvMy.toast = await toasts(tv.page, 3000);
      result.screens.tvMy.net = result.net.slice(net4);
      await shot(tv.page, '12-tv-sau-bam-bieu-quyet');
    }
    note('tv', { wait: result.screens.tvWait, my: result.screens.tvMy });

    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
    note('done', OUT);
  } catch (e) {
    result.error = String(e && e.stack || e);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
    console.error(result.error);
  } finally {
    try {
      if (adm) {
        await onUi(adm.page);
        await L.sweep(adm, 'QA-AUTOTEST SR403');
        if (meetId) result.cleanupMeet = await L.cleanupMeeting(adm, meetId, TITLE_M);
        note('cleanup', result.cleanupMeet);
        fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
      }
    } catch (e2) { console.error('cleanup', e2.message); }
    if (chu) await chu.ctx.close().catch(() => null);
    if (tv) await tv.ctx.close().catch(() => null);
    await browser.close().catch(() => null);
  }
})();
