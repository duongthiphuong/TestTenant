/**
 * Thư viện dùng chung cho run-wave3-*.js (HKG · iMeeting). Dựng phiên bằng API (D-25), đăng nhập theo alias,
 * gọi API bằng phiên của từng alias, dọn + verify (D-01/D-02). Log chỉ alias (D-04).
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const BASE = 'https://hopkhonggiay.ddns.net';
const OU_CODE = '00003.00001.00003'; // Phòng Công nghệ thông tin
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const loadAlias = (a) => {
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const line = ACC.find((l) => cellsOf(l)[0] === a);
  if (!line) throw new Error('Thiếu alias ' + a + ' trong account.md');
  const c = cellsOf(line);
  return { user: c[1], pass: c[2] };
};
const isoNoZ = (d) => d.toISOString().slice(0, 19);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VN = (d = new Date()) => new Date(d.getTime() + 7 * 3600e3);
const RUN_ID = VN().toISOString().replace(/[-:T]/g, '').slice(0, 12);

/** Đăng nhập một alias; trả {ctx,page,bearer(),api(method,url,body)} — api chạy fetch trong trang với Bearer của alias đó. */
async function login(browser, alias, { incognito = true } = {}) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  let bearer = null;
  page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  const a = loadAlias(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(6000);
  await page.goto(BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2500);
  const api = (method, url, body, withAuth = true) => page.evaluate(async ({ method, url, body, bearer, withAuth }) => {
    const headers = { 'Content-Type': 'application/json' };
    if (withAuth && bearer) headers.Authorization = bearer;
    let r; try { r = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined }); } catch (e) { return { status: 0, json: null, text: 'FETCH_ERR ' + e.message }; }
    let t; try { t = await r.text(); } catch (e) { return { status: r.status, json: null, text: 'BODY_ERR ' + e.message }; } let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer, withAuth });
  return { alias, ctx, page, api, bearer: () => bearer };
}

/** Dựng + Công bố một phiên bằng API admin. opts: {tag, startInMin, durMin, attendees:[alias], unit:boolean} */
async function seedMeeting(adm, ids, tpl, { tag, startInMin = 3, durMin = 90, attendees = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], unit = null, tomorrow = null, locationId = null, contents = 1 }) {
  // Server lưu/so khung giờ theo GIỜ ĐỊA PHƯƠNG VN (không đổi múi) → truyền wall-clock VN (quan sát 2026-10-12: UTC → «Không thể bắt đầu phiên họp ngoài khung thời gian»).
  const title = `QA-AUTOTEST ${tag} ${RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = tomorrow ? new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, tomorrow.hh, tomorrow.mm || 0)) : new Date(vn.getTime() + startInMin * 60e3);
  const to = new Date(f.getTime() + durMin * 60e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const att = attendees.map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  if (unit) att.push({ ParticipantType: unit.type, ParticipantId: unit.id });
  const body = {
    MeetingInformation: { Title: title, TypeId: tpl.typeId, From: isoNoZ(f), To: isoNoZ(to), LocationId: locationId || tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: Array.from({ length: contents }, (_, i) => { const cf = new Date(f.getTime() + i * 30 * 60e3); return { MeetingContentInformation: { Title: `QA-AUTOTEST ND${i + 1} ${tag}`, From: isoNoZ(cf), To: isoNoZ(new Date(cf.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: i }; }),
    NewMeetingAttendees: att,
    UpdateType: 0,
  };
  const c = await adm.api('POST', '/api/meeting-config/create-and-approve-publish', body);
  const found = await adm.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
  const v = found.json && found.json.value && found.json.value[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error('Không dựng được phiên ' + title + ': ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 200));
  return { id, title, from: f, to, realStart: tomorrow ? null : new Date(Date.now() + startInMin * 60e3), createStatus: c.status, statusAfter: v.Status ?? v.status };
}

/** Lấy typeId/locationId từ một phiên có sẵn (mẫu) — không sửa phiên đó. */
async function findTemplate(adm) {
  const list = await adm.api('GET', `/odata/Meetings?$select=Id&$top=40&$orderby=CreationTime desc`);
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    const mi = c && c.meetingInformation;
    if (mi && mi.typeId && mi.locationId) return { typeId: mi.typeId, locationId: mi.locationId, from: m.Id || m.id };
  }
  throw new Error('Không tìm được phiên mẫu để lấy typeId/locationId');
}

/** Id phòng họp theo phần tên (ví dụ «Phòng 101»). */
async function findRoom(adm, part) { const r = await adm.api('GET', '/odata/MeetingRooms?$top=100'); const x = ((r.json && r.json.value) || []).find((m) => (m.meetingRoomName || '').includes(part)); return x && x.id; }
const readAtt = async (adm, id, ids) => ((await adm.api('GET', '/api/meeting-config/' + id)).json.meetingAttendees || [])
  .map((x) => ({ type: x.participantType, who: Object.keys(ids).find((k) => ids[k] === x.participantId) || 'khác', status: x.status, delegated: x.delegatedPath ? 'có' : null, comment: x.comment ? 'có' : null, raw: x }));

/** Dọn + verify (D-01/D-02). Trả {steps,left}. */
async function cleanupMeeting(adm, id, title) {
  const steps = [];
  for (let attempt = 1; attempt <= 3; attempt++) {
    let d = await adm.api('POST', '/api/meeting-config/deletes', [id]);
    steps.push('deletes:' + d.status);
    if (d.status >= 300) {
      const cc = await adm.api('PUT', `/api/meeting-config/${id}/cancel-request-publish`, {});
      steps.push('cancel:' + cc.status);
      d = await adm.api('POST', '/api/meeting-config/deletes', [id]);
      steps.push('deletes:' + d.status);
    }
    const left = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title}')&$select=Id`);
    const n = ((left.json && left.json.value) || []).length;
    if (n === 0 || attempt === 3) return { steps, left: n };
    await sleep(4000); // 409 thoáng qua (xung đột đồng thời) → thử lại
  }
}

/** Bấm nút hiển thị cuối cùng khớp tên (ưu tiên phần tử sau cùng — thường là của hộp thoại đang mở). */
async function btn(page, re) {
  const loc = page.getByRole('button', { name: re });
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
  }
  const t = page.locator('button, a, [role=button], li, div').filter({ hasText: re });
  for (let i = (await t.count()) - 1; i >= 0; i--) {
    const e = t.nth(i);
    if (await e.isVisible().catch(() => false)) {
      const txt = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
      if (txt.length < 40) { await e.click().catch(() => null); return true; }
    }
  }
  return false;
}
async function dlgBtn(page, re) {
  for (const sc of ['[role=dialog]', '.ant-drawer-content', '.ant-modal', '.ant-popover', '.ant-popconfirm']) {
    const loc = page.locator(sc).filter({ has: page.getByRole('button', { name: re }) }).last();
    if (await loc.count() && await loc.isVisible().catch(() => false)) { await loc.getByRole('button', { name: re }).last().click().catch(() => null); return sc; }
  }
  return null;
}
/** Đợi nút hiển thị rồi bấm (poll) — tránh bấm trước khi UI dựng xong. */
async function waitClick(page, re, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const loc = page.getByRole('button', { name: re });
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      const b = loc.nth(i);
      if (await b.isVisible().catch(() => false) && await b.isEnabled().catch(() => false)) { await b.click().catch(() => null); return true; }
    }
    await page.waitForTimeout(500);
  }
  return false;
}
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
const buttonsOf = (page) => page.evaluate(() => {
  const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
  return [...new Set([...document.querySelectorAll('button,[role=button],[role=menuitem],[role=tab],a.btn')].filter(vis).map((e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 60))];
});

module.exports = { findRoom, BASE, OU_CODE, RUN_ID, chromium, loadAlias, isoNoZ, sleep, login, seedMeeting, findTemplate, readAtt, cleanupMeeting, btn, waitClick, dlgBtn, bodyText, buttonsOf };
