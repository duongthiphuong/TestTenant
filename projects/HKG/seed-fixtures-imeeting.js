/**
 * Seed lại fixture phiên họp trên hệ iMeeting (DB reset 2026-10) — QA yêu cầu 2026-10-06.
 * Thay `QA_Qc` → QA-AUTOTEST-FIX-QC · `QA_QC2` → QA-AUTOTEST-FIX-QC2 · nguồn Sao chép QA-AUTOTEST-SEED-KEEP-SOURCE.
 * Đăng ký fixture: README §7 (D-01). Cần chạy seed-users-imeeting.js trước.
 *
 *   node projects/HKG/seed-fixtures-imeeting.js            # tạo nếu chưa có + verify
 *   node projects/HKG/seed-fixtures-imeeting.js --reset-qc2 # xoá/huỷ QC2 rồi tạo lại (QC2 bị tiêu hao khi Bắt đầu phiên)
 *   node projects/HKG/seed-fixtures-imeeting.js --purge    # dọn cả 3 fixture (cờ dọn D-01)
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
const PURGE = process.argv.includes('--purge');
const RESET_QC2 = process.argv.includes('--reset-qc2');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `seed-fixtures-imeeting-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

// MeetingParticipantType: USER=1 · CHAIR=4 · SECRETARY=5 · DOCUMENT_APPROVER=6 · SUPPORTER=9
const ROSTER = [
  ['chu_tri', 4],
  ['thu_ky', 5],
  ['thanh_vien', 1],
  ['nguoi_uy_quyen', 1],
  ['ho_tro', 9],
  ['nguoi_duyet_tl', 6],
];
// status đích: 0 = Bản nháp (WAITING) · 4 = Công bố (ANNOUNCED)
const FIXTURES = [
  { title: 'QA-AUTOTEST-FIX-QC', target: 4, purpose: 'read-only — Quản trị phiên / thành phần (SM_73/74, REG_139–160)' },
  { title: 'QA-AUTOTEST-FIX-QC2', target: 4, purpose: 'tiêu hao — Bắt đầu phiên / tài liệu (SM_08, L-01/L-02 recheck)', consumable: true },
  { title: 'QA-AUTOTEST-SEED-KEEP-SOURCE', target: 0, purpose: 'nguồn Sao chép ổn định (SM_85, REG_010)' },
];
const STATUS_NAME = { 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Bị từ chối', 6: 'Đã hủy' };

const ACC_LINES = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
function loadAlias(alias) {
  const line = ACC_LINES.find((l) => l.includes('`' + alias + '`'));
  if (!line) throw new Error('account.md thiếu alias ' + alias);
  const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

// Giờ VN = UTC+7; API lưu không kèm Z (theo phiên demo)
function isoNoZ(d) {
  return d.toISOString().slice(0, 19);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  let bearer = null;
  page.on('request', (r) => {
    const h = r.headers()['authorization'];
    if (h && r.url().includes('/api/')) bearer = h;
  });
  const admin = loadAlias('admin_A');
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', admin.user);
  await page.fill('input[type=password]', admin.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  if (!bearer) throw new Error('admin_A không lấy được token');

  const api = (method, url, body) =>
    page.evaluate(
      async ({ method, url, body, bearer }) => {
        const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
        const t = await r.text();
        let j = null;
        try { j = JSON.parse(t); } catch (_) {}
        return { status: r.status, json: j, text: j ? null : t.slice(0, 400) };
      },
      { method, url, body, bearer }
    );
  const errMsg = (r) => (r.json && r.json.error && (r.json.error.message + (r.json.error.details ? ' — ' + r.json.error.details : ''))) || r.text || '';

  async function findByTitle(title) {
    const r = await api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Title,Status`);
    const items = (r.json && (r.json.value || r.json.items)) || [];
    return items.map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status !== undefined ? m.Status : m.status }));
  }
  async function readStatus(id) {
    const r = await api('GET', '/api/meeting-config/' + id);
    return r.json && r.json.meetingInformation ? r.json.meetingInformation.status : null;
  }
  async function removeMeeting(m) {
    const st = await readStatus(m.id);
    const steps = [];
    let d = await api('POST', '/api/meeting-config/deletes', [m.id]);
    steps.push('deletes:' + d.status);
    if (d.status >= 300) {
      // Công bố / Đang diễn ra không xoá trực tiếp → huỷ rồi xoá
      const c = await api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, {});
      steps.push('cancel:' + c.status);
      d = await api('POST', '/api/meeting-config/deletes', [m.id]);
      steps.push('deletes:' + d.status);
    }
    const left = (await findByTitle(m.title)).filter((x) => x.id === m.id);
    const after = left.length ? await readStatus(m.id) : null;
    // D-02: đã mất khỏi danh sách, hoặc ít nhất đã sang Đã hủy
    return { id: m.id.slice(0, 8), statusBefore: STATUS_NAME[st], steps, gone: left.length === 0, statusAfter: after === null ? null : STATUS_NAME[after] };
  }

  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A', mode: PURGE ? 'purge' : RESET_QC2 ? 'reset-qc2' : 'seed' }, fixtures: [] };

  // Lookup: user id theo alias · loại phiên + phòng lấy từ phiên demo Công bố (không bịa)
  const userIds = {};
  for (const [alias] of ROSTER) {
    const r = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(loadAlias(alias).user));
    if (!(r.status === 200 && r.json && r.json.id)) throw new Error('Thiếu user ' + alias + ' — chạy seed-users-imeeting.js trước');
    userIds[alias] = r.json.id;
  }
  const demo = await api('GET', `/odata/Meetings?$filter=startswith(Title,'[DEMO-5] Công bố')&$select=Id,Title`);
  const demoId = demo.json && (demo.json.value || [])[0] && (demo.json.value[0].Id || demo.json.value[0].id);
  if (!demoId) throw new Error('Không tìm thấy phiên demo làm mẫu loại phiên/phòng: ' + JSON.stringify(demo).slice(0, 300));
  const demoCfg = (await api('GET', '/api/meeting-config/' + demoId)).json.meetingInformation;
  report.lookup = { typeId: demoCfg.typeId.slice(0, 8), locationId: demoCfg.locationId.slice(0, 8), room: demoCfg.location && demoCfg.location.meetingRoomName };

  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 1, 0, 0)); // 08:00 VN hôm nay
  const to = new Date(from.getTime() + 60 * 24 * 3600 * 1000 + 9 * 3600 * 1000); // +60 ngày, 17:00 VN

  for (const fx of FIXTURES) {
    const row = { title: fx.title, purpose: fx.purpose };
    let existing = await findByTitle(fx.title);
    row.existedBefore = existing.length;

    if (PURGE || (RESET_QC2 && fx.consumable)) {
      row.removed = [];
      for (const m of existing) row.removed.push(await removeMeeting(m));
      existing = await findByTitle(fx.title);
      if (PURGE) {
        row.leftAfterPurge = existing.map((m) => STATUS_NAME[m.status]);
        report.fixtures.push(row);
        continue;
      }
    }

    if (existing.length > 1) row.warning = `Có ${existing.length} phiên trùng tiêu đề — không tạo thêm, cần dọn tay`;
    let id = existing[0] && existing[0].id;
    if (!id) {
      const body = {
        MeetingInformation: {
          Title: fx.title,
          TypeId: demoCfg.typeId,
          From: isoNoZ(from),
          To: isoNoZ(to),
          LocationId: demoCfg.locationId,
          Status: 0,
          RemindTime: 15,
          PrepareDocumentStatus: 1,
          NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
        },
        NewMeetingContents: [
          {
            MeetingContentInformation: {
              Title: 'QA-AUTOTEST Nội dung 1',
              From: isoNoZ(from),
              To: isoNoZ(new Date(from.getTime() + 2 * 3600 * 1000)),
              ProgramContent: '<p>Nội dung kiểm thử QA-AUTOTEST</p>',
              IsSendNotification: false,
              Order: 0,
              Status: 0,
            },
            NewMeetingAttendees: [],
            Order: 0,
          },
        ],
        NewMeetingAttendees: ROSTER.map(([alias, type]) => ({ ParticipantType: type, ParticipantId: userIds[alias] })),
        UpdateType: 0,
      };
      const url = fx.target === 4 ? '/api/meeting-config/create-and-approve-publish' : '/api/meeting-config';
      const c = await api('POST', url, body);
      row.create = { url, status: c.status };
      if (c.status >= 300) row.create.error = errMsg(c).slice(0, 400);
      id = c.json && (c.json.meetingId || c.json.id || (c.json.meeting && c.json.meeting.id));
      if (!id) {
        const again = await findByTitle(fx.title);
        id = again[0] && again[0].id;
      }
    }

    // Verify (D-02 / E-03): đọc lại trạng thái + thành phần qua API
    if (id) {
      const cfg = (await api('GET', '/api/meeting-config/' + id)).json;
      const st = cfg && cfg.meetingInformation && cfg.meetingInformation.status;
      const types = ((cfg && cfg.meetingAttendees) || []).map((a) => a.participantType);
      row.id = id.slice(0, 8);
      row.status = STATUS_NAME[st];
      row.statusOk = st === fx.target;
      row.rosterOk = ROSTER.every(([alias, type]) => (cfg.meetingAttendees || []).some((a) => a.participantId === userIds[alias] && a.participantType === type));
      row.attendeeTypes = types.join(',');
    }
    report.fixtures.push(row);
  }

  // Bằng chứng UI: lưới phiên lọc QA-AUTOTEST
  if (!PURGE) {
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    report.gridRows = await page.evaluate(() =>
      [...document.querySelectorAll('tr[data-row-key]')].map((t) => t.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /QA-AUTOTEST/.test(t))
    );
    await page.screenshot({ path: path.join(OUT, 'grid.png'), fullPage: true });
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(String(e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});
