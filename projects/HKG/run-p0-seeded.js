/**
 * P0 Wave 1 — 5 case cần dữ liệu nền: LPH_56, LPH_135, PH_46, PH_118, KM_47.
 * Dữ liệu nền (phòng/khách/loại) tạo bằng UI đúng step; phiên Bản nháp (LPH_135, PH_118) tạo bằng API
 * /api/meeting-config (cùng đường seed-fixtures-imeeting.js) vì form phiên 5 tab nằm ngoài đối tượng đo của case xóa-bị-chặn.
 * Thiếu dữ liệu không seed được → BLOCKED cause DATA + báo dev (không bỏ qua).
 */
const fs = require('fs'), path = require('path');
const L = require('./run-p0-lib.js');
const OUT = L.startRun('p0-seeded'); const R = [];
const PNG = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_png_500KB.png');
const T = (id, suf = '') => `QA-AUTOTEST ${id} ${L.RUN_ID}${suf}`;
const FORM = '.ant-modal, .ant-drawer';
const SAVE = '.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")';
const URLS = { types: ['/admin/meetings/types', 'Tìm theo tên, mô tả'], rooms: ['/admin/meetings/rooms', 'Tìm theo tên, mã phòng'], guests: ['/admin/meetings/guests', 'Tìm theo tên, số điện thoại, email'] };
const rec = (id, status, actual, ev, extra = {}) => {
  const prev = R.find((x) => x.id === id);
  if (prev) { prev.cleanupError = actual; console.log(id, 'CLEANUP-ERR', actual); return; }
  R.push({ id, status, actual, evidence: ev, ...extra }); console.log(id, status, '|', actual);
};
let bearer = null;
const api = (p, method, url, body) => p.evaluate(async ({ method, url, body, bearer }) => {
  const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
  return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
}, { method, url, body, bearer });
const open = async (p, k) => { await p.goto(L.BASE + URLS[k][0], { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); };
const search = async (p, k, s) => { const i = p.locator(`input[placeholder="${URLS[k][1]}"]`); await i.fill(s); await i.press('Enter'); await p.waitForTimeout(1500); };
const rows = (p, s) => p.locator('.ant-table-tbody tr.ant-table-row', { hasText: s });
const confirm = (p) => p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click();
const save = async (p) => { const w = L.toastWatch(p); await p.locator(SAVE).last().click(); const t = await w; await p.waitForTimeout(1200); return t; };
const addNew = async (p) => { await p.locator('button:has-text("Thêm mới")').last().click(); await p.waitForTimeout(900); };
// chọn trong antd Select theo nhãn form-item
const SELIDX = { 'Địa điểm mặc định': 0, 'Chủ trì': 2, 'Thư ký': 3, 'Người tham gia': 4, 'Khách mời': 5, 'Người hỗ trợ': 6 }; // thứ tự .ant-select trong modal Thêm loại phiên họp
async function pick(p, label, text) {
  const sel = p.locator('.ant-modal .ant-select:visible').nth(SELIDX[label]); await sel.scrollIntoViewIfNeeded({ timeout: 8000 });
  await sel.click({ timeout: 8000 }); await p.waitForTimeout(400);
  await sel.locator('input').first().fill(text); await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first().waitFor({ timeout: 10000 }).catch(() => {});
  const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first();
  if (!(await opt.count())) throw new Error('DATA: không có lựa chọn «' + text + '» trong ô «' + label + '»');
  await opt.click(); await p.waitForTimeout(500); await p.locator('.ant-modal-title').first().click({ force: true }).catch(() => {}); await p.waitForTimeout(300);
}
async function createRoom(p, name, extra) { await open(p, 'rooms'); await addNew(p); await p.locator('#meetingRoomName').fill(name); if (extra) await extra(); return save(p); }
async function createGuest(p, name, extra) { await open(p, 'guests'); await addNew(p); await p.locator('#fullName').fill(name); if (extra) await extra(); return save(p); }
async function createType(p, name, extra) { await open(p, 'types'); await addNew(p); await p.locator('#name').fill(name); if (extra) await extra(); return save(p); }
// dọn: xóa từng dòng khớp tiền tố, đọc lại (D-01/D-02)
async function sweep(p, k, prefix) {
  await open(p, k); await search(p, k, prefix);
  for (let i = 0; i < 6 && (await rows(p, prefix).count()); i++) {
    await rows(p, prefix).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(700); await confirm(p); await p.waitForTimeout(1500);
    await open(p, k); await search(p, k, prefix);
  }
  return rows(p, prefix).count();
}
async function odataFind(p, set, prefixField, text) {
  const r = await api(p, 'GET', `/odata/${set}?$top=50&$filter=isDeleted eq false&$orderby=creationTime desc`);
  const items = (r.json && r.json.value) || []; return items.find((x) => Object.values(x).some((v) => typeof v === 'string' && v.includes(text)));
}
async function createDraftMeeting(p, title, typeId, locationId) {
  const iso = (d) => d.toISOString().slice(0, 19); const from = new Date(Date.now() + 24 * 3600 * 1000); from.setUTCHours(2, 0, 0, 0); const to = new Date(from.getTime() + 2 * 3600 * 1000);
  const body = { MeetingInformation: { Title: title, TypeId: typeId, From: iso(from), To: iso(to), LocationId: locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST Nội dung 1', From: iso(from), To: iso(to), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
    NewMeetingAttendees: [], UpdateType: 0 };
  const r = await api(p, 'POST', '/api/meeting-config', body);
  const id = r.json && (r.json.meetingId || r.json.id || (r.json.meeting && r.json.meeting.id));
  return { status: r.status, id, err: r.status >= 300 ? JSON.stringify(r.json || r.text).slice(0, 300) : '' };
}
const delMeeting = async (p, id) => { const d = await api(p, 'POST', '/api/meeting-config/deletes', [id]); return d.status; };
let PG = null;
const guard = async (id, fn) => { try { await fn(); } catch (e) { const m = e.message.split('\n')[0]; if (PG) await L.shot(PG, OUT, id, 'loi').catch(() => {}); rec(id, 'BLOCKED', (/^DATA/.test(m) ? 'blockedCause=DATA · ' : 'lỗi dụng cụ: ') + m, null); } };

(async () => {
  console.log('selftest', L.selfTest());
  const b = await L.chromium.launch({ headless: true });
  const ctx = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); PG = p;
  p.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  const a = (() => { const A = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n'); const l = A.find((x) => x.includes('| `admin_A`')).split('|').map((s) => s.trim()).filter(Boolean); return { u: l[1].replace(/`/g, ''), pw: l[2].replace(/`/g, '') }; })();
  await p.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle' }); await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.u); await p.fill('input[type=password]', a.pw);
  await p.locator('button[type=submit]').click(); await p.waitForTimeout(7000); await open(p, 'types');
  if (!bearer) throw new Error('admin_A không lấy được token');
  const left = {};
  // Dọn tồn dư của lượt trước theo mã case (không đụng fixture đăng ký QA-AUTOTEST-FIX-*)
  for (const k of ['types', 'rooms', 'guests']) for (const c of ['PH_46', 'KM_47', 'LPH_56', 'LPH_135', 'PH_118']) { const r = await sweep(p, k, 'QA-AUTOTEST ' + c + ' '); if (r) console.log('TỒN DƯ không dọn được', k, c); }

  // ---------- PH_46: phòng đủ trường (tọa độ + sơ đồ PNG) ----------
  await guard('HKG_PH_46', async () => {
    const n = T('PH_46'); await open(p, 'rooms'); await addNew(p); await p.locator('#meetingRoomName').fill(n);
    await p.locator(FORM).locator(`input`).nth(3).fill('105.8338'); await p.locator(FORM).locator(`input`).nth(4).fill('21.0275');
    await p.locator(FORM).locator(`input[type=file]`).setInputFiles(PNG); await p.waitForTimeout(1500);
    const prev = await p.locator(FORM).locator(`img, .ant-upload-list-item`).count(); const ev1 = await L.shot(p, OUT, 'HKG_PH_46', 'xem-truoc');
    const t = await save(p); await search(p, 'rooms', n);
    await rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
    const vals = await p.locator(FORM).locator(`input`).evaluateAll((els) => els.map((e) => e.value)); const img = await p.locator(FORM).locator(`img, .ant-upload-list-item`).count(); const ev = await L.shot(p, OUT, 'HKG_PH_46', 'ket-qua');
    const ok = vals.some((v) => v === n) && vals.some((v) => /105\.8338/.test(v)) && vals.some((v) => /21\.0275/.test(v)) && img > 0 && prev > 0;
    rec('HKG_PH_46', ok ? 'PASS' : 'FAIL', `xem trước ảnh=${prev} · toast="${t}" · Sửa: tên/kinh độ/vĩ độ khớp=${vals.some((v) => /105\.8338/.test(v)) && vals.some((v) => /21\.0275/.test(v))} · ảnh sau lưu=${img}`, ev, { evidencePreview: ev1 });
    await p.keyboard.press('Escape'); left.PH_46 = await sweep(p, 'rooms', n);
  });

  // ---------- KM_47: khách đủ trường ----------
  await guard('HKG_KM_47', async () => {
    const n = T('KM_47'); const email = `qa.km47.${L.RUN_ID}@example.com`; await open(p, 'guests'); await addNew(p);
    await p.locator(FORM).locator(`input[type=file]`).first().setInputFiles(PNG); await p.waitForTimeout(1200);
    await p.locator('#fullName').fill(n);
    const dob = p.locator('#dateOfBirth'); await dob.click(); await dob.fill('15/03/1985'); await dob.press('Enter'); await p.waitForTimeout(500);
    await p.locator(FORM).locator('label:has-text("Nữ")').first().click();
    await p.locator('#unit').fill('Sở Nội vụ'); await p.locator('#position').fill('Phó Giám đốc'); await p.locator('#phone').fill('0900004747'); await p.locator('#email').fill(email);
    const sw = p.locator(FORM).locator(`.ant-switch`).first(); if ((await sw.getAttribute('aria-checked')) !== 'true') await sw.click();
    const ev1 = await L.shot(p, OUT, 'HKG_KM_47', 'truoc-luu'); const t = await save(p); await search(p, 'guests', n);
    await rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
    const vals = await p.locator(FORM).locator(`input`).evaluateAll((els) => els.map((e) => e.value)); const sw2 = await p.locator(FORM).locator(`.ant-switch`).first().getAttribute('aria-checked');
    const nuChecked = await p.locator(FORM).locator(`.ant-radio-wrapper-checked`).allInnerTexts(); const ev = await L.shot(p, OUT, 'HKG_KM_47', 'ket-qua');
    const chk = { ten: vals.includes(n), dob: vals.some((v) => /15\/03\/1985|1985-03-15/.test(v)), unit: vals.includes('Sở Nội vụ'), pos: vals.includes('Phó Giám đốc'), phone: vals.includes('0900004747'), email: vals.includes(email), sw: sw2 === 'true', nu: nuChecked.some((x) => /Nữ/.test(x)) };
    rec('HKG_KM_47', Object.values(chk).every(Boolean) ? 'PASS' : 'FAIL', `toast="${t}" · Sửa khớp: ${JSON.stringify(chk)}`, ev, { evidenceBefore: ev1 });
    await p.keyboard.press('Escape'); left.KM_47 = await sweep(p, 'guests', n);
  });

  // ---------- LPH_56: loại đủ trường ----------
  await guard('HKG_LPH_56', async () => {
    const n = T('LPH_56'); const room = T('LPH_56', ' PH-A'); const guest = T('LPH_56', ' KM');
    await createRoom(p, room); await createGuest(p, guest);
    await open(p, 'types'); await addNew(p); await p.locator('#name').fill(n); await p.locator('textarea').first().fill('Họp giao ban QA');
    await pick(p, 'Địa điểm mặc định', room); await pick(p, 'Chủ trì', 'QA-AUTOTEST Chủ trì'); await pick(p, 'Thư ký', 'QA-AUTOTEST Thư ký');
    await pick(p, 'Người tham gia', 'QA-AUTOTEST Thành viên'); await pick(p, 'Khách mời', guest); await pick(p, 'Người hỗ trợ', 'QA-AUTOTEST Hỗ trợ');
    const ev1 = await L.shot(p, OUT, 'HKG_LPH_56', 'truoc-luu'); const t = await save(p); await search(p, 'types', n);
    await rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
    const txt = (await p.locator(FORM).last().innerText()).replace(/\s+/g, ' '); const vals = await p.locator(FORM).locator(`input, textarea`).evaluateAll((els) => els.map((e) => e.value));
    const tags = [txt]; const ev = await L.shot(p, OUT, 'HKG_LPH_56', 'ket-qua');
    const chk = { ten: vals.includes(n), mota: vals.includes('Họp giao ban QA'), dd: tags.some((x) => x.includes(room)), ct: tags.some((x) => x.includes('QA-AUTOTEST Chủ trì')), tk: tags.some((x) => x.includes('QA-AUTOTEST Thư ký')), tg: tags.some((x) => x.includes('QA-AUTOTEST Thành viên')), km: tags.some((x) => x.includes(guest)), ht: tags.some((x) => x.includes('QA-AUTOTEST Hỗ trợ')), hd: /Hoạt động/.test(txt) };
    rec('HKG_LPH_56', Object.values(chk).every(Boolean) ? 'PASS' : 'FAIL', `toast="${t}" · Sửa khớp: ${JSON.stringify(chk)}`, ev, { evidenceBefore: ev1 });
    await p.keyboard.press('Escape'); left.LPH_56 = [await sweep(p, 'types', n), await sweep(p, 'rooms', room), await sweep(p, 'guests', guest)];
  });

  // ---------- LPH_135 / PH_118: xóa bị chặn khi đang gán phiên ----------
  for (const [id, kind] of [['LPH_135', 'types'], ['PH_118', 'rooms']]) {
    await guard('HKG_' + id, async () => {
      const base = T(id); const room = kind === 'rooms' ? base : T(id, ' PH-A'); const type = kind === 'types' ? base : T(id, ' LPH'); const meeting = T(id, ' PHIEN'); let meetingId = null;
      try {
        await createRoom(p, room); await createType(p, type);
        const ty = await odataFind(p, 'MeetingTypes', 'name', type); const rm = await odataFind(p, 'MeetingRooms', 'meetingRoomName', room);
        if (!ty || !rm) throw new Error(`DATA: không đọc được id loại/phòng vừa tạo qua OData (type=${!!ty}, room=${!!rm}) — cần dev cho biết tên trường`);
        const m = await createDraftMeeting(p, meeting, ty.id || ty.Id, rm.id || rm.Id);
        if (!m.id) throw new Error(`DATA: không tạo được phiên Bản nháp qua API (HTTP ${m.status}) ${m.err} — cần dev hỗ trợ seed`);
        meetingId = m.id;
        await open(p, kind); await search(p, kind, base); await rows(p, base).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800);
        const popup = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' '); const w = L.toastWatch(p); await confirm(p); const t = await w; await p.waitForTimeout(1500);
        const msg = (await p.locator('.ant-message, .ant-notification, .ant-modal').allInnerTexts().catch(() => [])).join(' ').replace(/\s+/g, ' ');
        await open(p, kind); await search(p, kind, base); const still = await rows(p, base).count(); const ev = await L.shot(p, OUT, 'HKG_' + id, 'ket-qua');
        const blocked = /sử dụng|gắn với phiên/i.test(t + ' ' + msg); rec('HKG_' + id, still === 1 && blocked ? 'PASS' : 'FAIL', `popup="${popup}" · thông báo="${t || msg}" · bản ghi còn lại=${still}`, ev, { note: 'chữ chặn xóa chép nguyên văn (R-1)' });
      } finally {
        if (meetingId) { const s = await delMeeting(p, meetingId); left[id + '_meetingDeleteHTTP'] = s; }
        left[id] = [await sweep(p, 'types', base === type ? base : type), await sweep(p, 'rooms', room)];
      }
    });
  }
  // sweeper cuối: mọi bản ghi theo Run ID của lượt này
  const sw = {}; for (const k of ['types', 'rooms', 'guests']) { await open(p, k); await search(p, k, `QA-AUTOTEST`); sw[k] = (await p.locator('.ant-table-tbody tr.ant-table-row', { hasText: L.RUN_ID }).count()); }
  console.log('sweeper theo RunID:', JSON.stringify(sw), 'cleanup:', JSON.stringify(left));
  await b.close();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: L.BASE, runId: L.RUN_ID, time: new Date().toISOString(), account: 'admin_A', selfTest: L.selfTest() }, cleanup: left, sweeper: sw, results: R }, null, 2));
  console.log(OUT);
})();
