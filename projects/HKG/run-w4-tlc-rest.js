/**
 * Sheet «Tài liệu phiên - Chủ đề, duyệt» — các HKG_TLC_* chưa có kết quả đo mới nhất.
 * Bỏ HKG_TLC_29 và mọi case [security]/XSS (TLC_36, TLC_50): lane security không được gọi tên.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò (đăng nhập alias riêng, không sửa quyền).
 * Khuôn: run-wave4-s1.js + w4-form.js + w3-lib.js.
 *
 *   node --use-system-ca projects/HKG/run-w4-tlc-rest.js
 */
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');
const L = require('./w3-lib');
const { Form, clickVisible } = require('./w4-form');
const { kiemVeSinh } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 've-sinh'));
const { xacNhanDungHe } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'dau-van-tay'));

const SKIP = new Set(['HKG_TLC_29', 'HKG_TLC_36', 'HKG_TLC_50']);
const GAP = ['01', '04', '05', '07', '17', '43', '52', '53', '54', '55', '61', '65', '66', '67', '71', '72', '79', '81', '83', '84', '85', '86', '87', '88', '89', '90', '91', '92', '93', '94', '95', '96', '97', '99', '100', '101', '102'];
const ONLY = (process.argv[2] || '').split(',').filter(Boolean).map((x) => 'HKG_' + x.replace(/^HKG_/, ''));
const want = (code) => {
  const id = 'HKG_' + code;
  if (SKIP.has(id)) return false;
  if (ONLY.length) return ONLY.includes(id);
  return GAP.includes(code.replace('TLC_', ''));
};

function scorerSelfTest() {
  const decide = (checks, ev) => {
    if (!checks.length) return 'BLOCKED';
    if (checks.some((c) => !c.ok)) return 'FAIL';
    return ev.length ? 'PASS' : 'BLOCKED';
  };
  const t = [
    ['PASS có ảnh', decide([{ ok: true }], ['a.png']) === 'PASS'],
    ['không PASS khi thiếu ảnh', decide([{ ok: true }], []) === 'BLOCKED'],
    ['FAIL khi lệch', decide([{ ok: false }], ['a.png']) === 'FAIL'],
    ['không check → BLOCKED', decide([], ['a.png']) === 'BLOCKED'],
  ];
  return { ok: t.every(([, v]) => v), n: t.filter(([, v]) => v).length, y: t.length, bad: t.filter(([, v]) => !v).map(([k]) => k) };
}

const stMeas = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
const stScore = scorerSelfTest();
const measOk = stMeas.status === 0 && /29 đạt/.test(stMeas.stdout || '');
if (!measOk || !stScore.ok) {
  console.error('Cổng dụng cụ đo: KHÔNG ĐẠT.');
  console.error('measurement-integrity:', (stMeas.stdout || stMeas.stderr || '').trim());
  console.error('bộ chấm:', stScore.n + '/' + stScore.y, stScore.bad.join(', '));
  process.exit(2);
}
console.log('Cổng dụng cụ đo: ĐẠT. Self-test measurement-integrity 29/29 · bộ chấm', stScore.n + '/' + stScore.y);

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-tlc-rest-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const results = [], created = [], CLEAN = [], QUESTIONS = [];
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8' }).stdout.trim();
const FP = { url: null, expectedUrl: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), accounts: ['admin_A'], bundle: null, commit: sha || null, selftest: 'ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4', hygiene: null };
const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, questions: QUESTIONS }, null, 2), 'utf8');
function rec(id, status, o = {}) {
  const r = { id, status, ...o, actual: san(o.actual), summary: san(o.summary), time: new Date().toISOString() };
  results.push(r);
  console.log(`[${status}] ${id} — ${(r.summary || '').slice(0, 180)}`);
  save();
  circuit();
  return r;
}
function q(n, title, checkId, vanDe, anhHuong) { QUESTIONS.push({ n, title, checkId, vanDe, anhHuong }); }

const OK = /thành công/i;
const TV = 'QA-AUTOTEST Thành viên', HT = 'QA-AUTOTEST Hỗ trợ', TK = 'QA-AUTOTEST Thư ký', ND = 'QA-AUTOTEST Người duyệt TL', DVI = 'Phòng Công nghệ thông tin';
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const pdf = (name, rel = 'valid/valid_pdf_1KB.pdf') => ({ name, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(FIX, rel)) });
let ADM = null, IDS = {}, TPL = null, BROWSER = null;
const byId = {};
const roomFail = { n: 0, ev: null, msg: '' };
let stopRoom = false;

function circuit() {
  if (results.length === 0 || results.length % 10 !== 0) return;
  const counts = {};
  for (const r of results) if (r.status === 'BLOCKED' && r.blockedCause) counts[r.blockedCause] = (counts[r.blockedCause] || 0) + 1;
  for (const [cause, n] of Object.entries(counts)) {
    if (n / results.length > 0.3) {
      fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: ${cause} chiếm ${n}/${results.length} (>30%)\n- Đã chạy: ${results.map((r) => r.id + '=' + r.status).join(', ')}\n- Case còn lại phụ thuộc nguyên nhân này sẽ NOT-RUN. Case không phụ thuộc vẫn chạy.\n`, 'utf8');
      console.log('NGẮT MẠCH', cause, n + '/' + results.length);
    }
  }
}

async function seedPub(tag, opts = {}) {
  for (let k = 1; ; k++) {
    try {
      const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...opts });
      created.push({ id: m.id, title: m.title });
      return m;
    } catch (e) { if (k >= 3 || !/409/.test(String(e.message))) throw e; await L.sleep(4000 * k); }
  }
}
async function seedDraft(tag, opts = {}) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
  const to = new Date(f.getTime() + 2 * 3600e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const attendees = opts.attendees || ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'];
  const att = attendees.map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] }));
  const nC = opts.contents || 1;
  const body = {
    MeetingInformation: { Title: title, TypeId: TPL.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: opts.prepareStatus ?? 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: Array.from({ length: nC }, (_, i) => ({ MeetingContentInformation: { Title: `QA-AUTOTEST ND${i + 1} ${tag}`, From: L.isoNoZ(new Date(f.getTime() + i * 30 * 60e3)), To: L.isoNoZ(new Date(f.getTime() + (i + 1) * 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: i })),
    NewMeetingAttendees: att, UpdateType: 0,
  };
  const c = await ADM.api('POST', '/api/meeting-config', body);
  const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
  const v = found.json && found.json.value && found.json.value[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error(`DATA: không dựng được phiên nháp ${title}: ${c.status}`);
  created.push({ id, title });
  return { id, title, status: v.Status ?? v.status };
}
async function cleanupOne(m) {
  if (!m || CLEAN.some((c) => c.id === m.id)) return;
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  let r = await L.cleanupMeeting(ADM, m.id, m.title);
  if (r.left > 0) { await L.sleep(5000); const r2 = await L.cleanupMeeting(ADM, m.id, m.title); r = { steps: [...r.steps, 'thử lại sau 5s', ...r2.steps], left: r2.left }; }
  CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  save();
}
async function shot(page, id, name) {
  const d = path.join(OUT, 'evidence', id); fs.mkdirSync(d, { recursive: true });
  const f = path.join(d, `${id}__${name}.png`);
  await page.screenshot({ path: f }).catch(() => null);
  return `evidence/${id}/${id}__${name}.png`;
}
async function toastPoll(page, n = 12) {
  let t = '';
  for (let i = 0; i < n; i++) {
    await page.waitForTimeout(250);
    const x = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
    if (x && !t.includes(x)) t += (t ? ' | ' : '') + x;
  }
  return san(t);
}
const activeTab = (page) => page.locator('.ant-tabs-tab-active').first().innerText().catch(() => '');

async function T(code, pr, fn, opts = {}) {
  const id = 'HKG_' + code;
  if (!want(code)) return;
  if (opts.room && stopRoom) {
    return rec(id, 'NOT-RUN', { pr, summary: `Ngắt mạch: upload trong phòng lỗi 415 đã xác nhận (${roomFail.msg}). Không bấm Bắt đầu phiên.`, evidence: roomFail.ev ? [roomFail.ev] : [], blockedCause: 'FEATURE' });
  }
  const checks = [], obs = [], notes = [], ev = [];
  const x = {
    tag: code, m: null,
    name: (suffix) => `QA-AUTOTEST ${code} ${L.RUN_ID} ${suffix}`,
    chk: (label, ok, detail = '') => { checks.push({ label, ok: !!ok, detail: san(detail) }); },
    obs: (s) => obs.push(san(s)), note: (s) => notes.push(s),
    stop: (cause, msg) => { x.blocked = { cause, msg }; },
    shotP: async (page, n) => { ev.push(await shot(page, id, n)); },
    keep: (p) => { if (p) ev.push(p); },
    blocked: null,
  };
  let m = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    checks.length = 0; obs.length = 0; notes.length = 0; x.blocked = null;
    try {
      m = opts.use || (opts.draft ? await seedDraft(code, opts.seed || {}) : await seedPub(code, opts.seed || {}));
      x.m = m;
      const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
      x.D = D;
      x.shot = async (n) => { ev.push(await D.shot(id, n)); };
      if (!opts.noOpen) await D.open();
      await fn(D, x);
      break;
    } catch (e) {
      const msg = String(e.message).split('\n')[0];
      if (attempt === 2 || /^(DATA|FEATURE|ENV)/.test(msg)) {
        x.blocked = { cause: (msg.match(/^(DATA|FEATURE|ENV)/) || ['TOOL'])[0], msg };
        try { ev.push(await shot(ADM.page, id, 'loi')); } catch (_) {}
        break;
      }
      console.log(`  ↻ ${id}: «${msg.slice(0, 80)}» — thử lại 1 lần`);
      if (m && !opts.use) await cleanupOne(m).catch(() => null);
    }
  }
  try { if (ADM.page.url().includes('meetingId')) await ADM.page.keyboard.press('Escape'); } catch (_) {}
  if (m && !opts.use) await cleanupOne(m).catch((e) => notes.push('dọn lỗi: ' + e.message.slice(0, 80)));
  if (x.blocked) return rec(id, 'BLOCKED', { pr, blockedCause: x.blocked.cause, summary: `${id} ${x.m ? x.m.id : ''}: ${x.blocked.msg}`, actual: obs.join(' · '), evidence: ev.filter(Boolean) });
  const bad = checks.filter((c) => !c.ok);
  const evOk = ev.filter(Boolean);
  let status;
  if (!checks.length) status = obs.length ? 'OBSERVED' : 'BLOCKED';
  else if (!bad.length && !evOk.length) status = 'BLOCKED';
  else status = bad.length ? 'FAIL' : 'PASS';
  byId[id] = status;
  rec(id, status, {
    pr,
    summary: checks.length ? checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.label}${c.detail ? ` (${c.detail})` : ''}`).join(' · ') : (obs[0] || 'không có vế chấm được'),
    actual: [`${id}`, x.m ? `meeting=${x.m.id}` : '', ...obs].filter(Boolean).join(' · '),
    notes: notes.length ? notes : undefined,
    evidence: evOk,
    blockedCause: status === 'BLOCKED' ? (checks.length ? 'TOOL' : 'SPEC') : undefined,
    label: bad.length ? 'Potential Failure — chưa phải bug, không log ticket (H-02)' : undefined,
  });
}

async function openCreate(page) {
  // UI 2026-12: tạo mới = trang shell `/admin/meetings/new` (không còn modal chồng list).
  await page.goto(L.BASE + '/admin/meetings/new', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForURL((u) => /\/admin\/meetings\/new/.test(u.pathname), { timeout: 30000 }).catch(() => null);
  await page.locator('.meeting-page-shell-container, .ant-modal.meeting-page-shell-container').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => null);
  await page.waitForTimeout(1500);
  if (!(await page.locator('.meeting-page-shell-container, .ant-tabs-tab').count())) {
    await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2000);
    await clickVisible(page.locator('button').filter({ hasText: /Thêm mới|Tạo mới|Add/ }));
    await page.waitForTimeout(2000);
  }
  const dlg = page.locator('.ant-modal.meeting-page-shell-container, .meeting-page-shell-container, .ant-modal').filter({ hasText: /Tạo mới phiên họp|Thông tin phiên họp|Cập nhật phiên họp/ }).last();
  return dlg;
}
async function setPrep(D, on) {
  await D.tab(/Thông tin phiên họp/);
  const item = D.dlg().locator('.ant-form-item, .ant-row').filter({ hasText: /Chuẩn bị tài liệu sau khi công bố/ }).first();
  if (!(await item.count())) return { found: false };
  const sw = item.locator('.ant-switch').first();
  const cur = await sw.evaluate((e) => e.classList.contains('ant-switch-checked')).catch(() => null);
  if (cur !== null && cur !== on) { await sw.click(); await D.page.waitForTimeout(400); }
  const after = await sw.evaluate((e) => e.classList.contains('ant-switch-checked')).catch(() => null);
  await D.tab(/^\s*Tài liệu\s*$/);
  return { found: true, on: after };
}
async function guiDuyet(D) {
  const b = D.dlg().locator('button').filter({ hasText: /Gửi Duyệt/ }).last();
  if (!(await b.count())) return '';
  await b.click();
  await D.page.waitForTimeout(800);
  await L.dlgBtn(D.page, /^(Đồng ý|Xác nhận|OK)$/);
  return toastPoll(D.page);
}
async function statusOf(id) {
  const r = await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${id}&$select=Status`);
  const v = r.json && r.json.value && r.json.value[0];
  return v ? (v.Status ?? v.status) : null;
}

async function withAlias(alias, fn) {
  let s;
  try { s = await L.login(BROWSER, alias); } catch (e) { return { login: false, err: String(e.message).split('\n')[0] }; }
  try { return await fn(s); } finally { await s.ctx.close().catch(() => null); }
}
async function memberUpload(meeting, topicName, file, id) {
  return withAlias('thanh_vien', async (tv) => {
    const p = tv.page; const o = { login: true, writes: [] };
    p.on('response', (r) => { const m = r.request().method(); if (m !== 'GET' && r.url().includes('/api/')) o.writes.push(`${m} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); });
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await clickVisible(p.locator('li, a, [role=menuitem], span').filter({ hasText: /^Tài liệu cá nhân$/ }));
    await p.waitForTimeout(2000);
    o.ev1 = await shot(p, id, 'tv-tai-lieu-ca-nhan');
    const row = p.locator('tr, [class*=row], div').filter({ hasText: topicName }).last();
    o.rowFound = (await row.count()) > 0 && (await row.isVisible().catch(() => false));
    if (!o.rowFound) { o.txt = san(await L.bodyText(p)).slice(0, 240); return o; }
    await row.locator('button').last().click().catch(() => null);
    await p.waitForTimeout(800);
    o.menu = san(await p.locator('.ant-dropdown:not(.ant-dropdown-hidden), [role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    o.addOk = await clickVisible(p.locator('li, [role=menuitem], .ant-dropdown-menu-item').filter({ hasText: /Thêm tài liệu/ }));
    if (!o.addOk) { o.ev2 = await shot(p, id, 'tv-khong-them'); return o; }
    await p.locator('input[type=file]').last().setInputFiles(file);
    await p.waitForTimeout(2500);
    await p.locator('.ant-modal').filter({ hasText: /File chờ xác nhận|Xác nhận/ }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    o.toast = await toastPoll(p);
    o.ev2 = await shot(p, id, 'tv-sau-them');
    await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await p.waitForTimeout(2000);
    await clickVisible(p.locator('li, a, [role=menuitem], span').filter({ hasText: /^Tài liệu cá nhân$/ }));
    await p.waitForTimeout(1500);
    o.tvText = san(await L.bodyText(p));
    o.ev3 = await shot(p, id, 'tv-sau-tai');
    return o;
  });
}
async function bellOf(alias, id, name) {
  return withAlias(alias, async (s) => {
    const p = s.page;
    await p.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await p.waitForTimeout(2000);
    const b = p.locator('.anticon-bell, [aria-label*="thông báo"], [class*="notification"]').first();
    const found = (await b.count()) > 0;
    if (found) { await b.click().catch(() => null); await p.waitForTimeout(1200); }
    const text = san(await p.locator('.ant-dropdown:not(.ant-dropdown-hidden), .ant-popover:not(.ant-popover-hidden), .ant-list').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
    const ev = await shot(p, id, name);
    return { login: true, found, text, ev };
  });
}
async function lobbyMenu(alias, meeting, menuRe, id, name) {
  return withAlias(alias, async (s) => {
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    const startN = await p.locator('button').filter({ hasText: /Bắt đầu phiên/ }).count();
    await clickVisible(p.locator('li, a, [role=menuitem], span').filter({ hasText: menuRe }));
    await p.waitForTimeout(1800);
    const body = san(await L.bodyText(p));
    const ev = await shot(p, id, name);
    return { login: true, body, ev, startN, url: p.url() };
  });
}
async function contentDocs(alias, meeting, ndRe, id, name) {
  return withAlias(alias, async (s) => {
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    const item = p.locator('span, div, a').filter({ hasText: ndRe }).first();
    const seen = (await item.count()) > 0;
    if (seen) { await item.click().catch(() => null); await p.waitForTimeout(1500); }
    const body = san(await L.bodyText(p));
    const ev = await shot(p, id, name);
    return { login: true, seen, body, ev };
  });
}
async function openPanel(alias, meetingId) {
  const s = await L.login(BROWSER, alias);
  await s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await s.page.waitForTimeout(4000);
  return s;
}
const counters = (t) => ((t || '').match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt):\s*\d+(\/\d+)?/g) || []).join(' · ');

/** chu_tri vào phòng Công bố — không bấm «Bắt đầu phiên». */
async function roomAdd(meeting, topicName, file, id) {
  const s = await L.login(BROWSER, 'chu_tri');
  const p = s.page;
  const o = { joined: false, failed: false };
  try {
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await L.waitClick(p, /Xác nhận tham gia/);
    await p.waitForTimeout(800);
    await L.waitClick(p, /Tham gia phiên họp/);
    await p.waitForTimeout(3500);
    o.joined = /join=1/.test(p.url());
    o.url = p.url();
    if (!o.joined) { o.ev = await shot(p, id, 'khong-vao-phong'); return o; }
    const start = p.locator('button').filter({ hasText: /Bắt đầu phiên/ });
    o.startVisible = await start.count();
    await p.locator('button:has([aria-label="folder"])').last().click().catch(() => null);
    await p.waitForTimeout(1800);
    const row = p.locator('div, li, tr').filter({ hasText: topicName }).filter({ has: p.locator('button[aria-label="Thêm hành động"]') }).last();
    const fcP = p.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
    if (await row.count()) await row.locator('button[aria-label="Thêm hành động"]').last().click();
    await p.waitForTimeout(600);
    const added = await clickVisible(p.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Thêm tài liệu$/ }));
    o.menuOk = added;
    if (!added) { o.ev = await shot(p, id, 'khong-them-tai-lieu'); return o; }
    const fc = await fcP;
    if (fc) await fc.setFiles(file).catch(() => null);
    else await p.locator('input[type=file]').last().setInputFiles(file).catch(() => null);
    await p.waitForTimeout(2500);
    const pop = p.locator('.ant-modal').filter({ hasText: /Kéo file|File chờ/ }).last();
    const txt = (await pop.count()) ? (await pop.innerText()) : '';
    o.pending = Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0);
    if (o.pending > 0) { await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await p.waitForTimeout(2500); }
    const upDlg = p.locator('.ant-modal').filter({ hasText: 'Không thể tải lên tệp' }).last();
    o.failed = (await upDlg.count()) > 0 && (await upDlg.isVisible().catch(() => false));
    o.toast = await toastPoll(p, 8);
    o.names = await p.locator('.meeting-tree-title').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
    o.cnt = counters(await L.bodyText(p));
    o.ev = await shot(p, id, o.failed ? 'upload-415' : 'sau-tai');
    if (o.failed) { await upDlg.locator('button.ant-modal-close, button[aria-label="Close"]').first().click().catch(() => p.keyboard.press('Escape')); roomFail.n++; roomFail.ev = o.ev; roomFail.msg = o.toast || 'Không thể tải lên tệp'; if (roomFail.n >= 2) stopRoom = true; }
    return o;
  } finally { await s.ctx.close().catch(() => null); }
}

async function rowMenu(D, re) {
  const row = D.dlg().locator('.ant-table-tbody tr').filter({ hasText: re }).first();
  await row.locator('button[aria-label="Thêm hành động"], button').last().click();
  await D.page.waitForTimeout(700);
  const menu = D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden)');
  const items = san(await menu.innerText().catch(() => '')).replace(/\s+/g, ' ');
  return { items, menu };
}
async function openAdv(D) {
  const sel = D.generalSel();
  await sel.scrollIntoViewIfNeeded().catch(() => null);
  const host = sel.locator('xpath=ancestor::*[contains(@class,"ant-form-item") or contains(@class,"ant-space")][1]');
  const icon = host.locator('button, .anticon-search, [aria-label*="Tìm"], [class*="search"]').first();
  let opened = false;
  if (await icon.count()) { await icon.click().catch(() => null); opened = true; }
  if (!opened) {
    const any = D.dlg().locator('button').filter({ hasText: /Tìm kiếm nâng cao/ });
    if (await any.count()) { await any.first().click(); opened = true; }
  }
  await D.page.waitForTimeout(1000);
  const pop = D.page.locator('.ant-modal').filter({ hasText: /Thêm thành phần|Tìm kiếm/ }).last();
  const vis = (await pop.count()) > 0 && (await pop.isVisible().catch(() => false)) && !(await pop.innerText()).includes('Cập nhật phiên họp');
  return { opened: vis, pop };
}

function markRoom(o, x) {
  x.obs(`vào phòng=${o.joined} url=${(o.url || '').replace(L.BASE, '')} nút Bắt đầu phiên thấy=${o.startVisible || 0} (không bấm) · thêm=${o.menuOk} chờ=${o.pending} toast=${o.toast || ''} · 415=${o.failed}`);
  x.keep(o.ev);
}

async function cases() {
  await T('TLC_01', 'P1', async (D, x) => {
    const dlg = await openCreate(ADM.page);
    const title = san(await dlg.innerText().catch(() => '')).slice(0, 40);
    x.obs(`form: «${title}»`);
    await clickVisible(ADM.page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }));
    await ADM.page.waitForTimeout(1200);
    const has = await dlg.locator('button').filter({ hasText: /Thêm chủ đề/ }).count();
    await x.shotP(ADM.page, 'tao-moi-tai-lieu');
    if (!has) {
      x.stop('FEATURE', 'Tab Tài liệu form «Tạo mới phiên họp» không có «Thêm chủ đề» — Blocked Q-HKG-148, không Failed');
      q('Q-HKG-148', 'Form Tạo mới không có Thêm chủ đề', 'HKG_TLC_01', 'Tab Tài liệu form Tạo mới không có cấp Chủ đề', 'TLC_01, TLC_99');
      await dlg.locator('button').filter({ hasText: /^Đóng$/ }).last().click().catch(() => null);
      await L.dlgBtn(ADM.page, /^Xác nhận$/);
      return;
    }
    await clickVisible(dlg.locator('button').filter({ hasText: /Thêm chủ đề/ }));
    await ADM.page.waitForTimeout(800);
    const body = (await dlg.innerText()).replace(/\s+/g, ' ');
    x.chk('Có nút Thêm chủ đề và Sắp xếp chủ đề', /Thêm chủ đề/.test(body) && /Sắp xếp chủ đề/.test(body), body.slice(0, 180));
    x.chk('Tên mặc định «Chủ đề chưa đặt tên»', /Chủ đề chưa đặt tên/.test(body));
    await x.shot('sau-them');
    await dlg.locator('button').filter({ hasText: /^Đóng$/ }).last().click().catch(() => null);
    await L.dlgBtn(ADM.page, /^Xác nhận$/);
  }, { noOpen: true, use: { id: 'khong-tao', title: 'không lưu' } });

  await T('TLC_04', 'P3', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.upload(pdf(x.name('TL1.pdf')));
    await D.generalSel().click().catch(() => null);
    const order = [];
    for (let k = 0; k < 8; k++) {
      await D.page.keyboard.press('Tab');
      const d = await D.page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { t: (e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.innerText || e.tagName || '').replace(/\s+/g, ' ').slice(0, 40), outline: s.outlineStyle + s.outlineWidth }; });
      order.push(d.t);
    }
    x.obs(`thứ tự Tab: ${order.join(' → ')}`);
    x.chk('Focus đổi phần tử, không kẹt một chỗ', new Set(order).size >= 3, order.join('|'));
    const back = [];
    for (let k = 0; k < 8; k++) { await D.page.keyboard.press('Shift+Tab'); const t = await D.page.evaluate(() => (document.activeElement.getAttribute('placeholder') || document.activeElement.innerText || '').replace(/\s+/g, ' ').slice(0, 40)); back.push(t); }
    x.obs(`Shift+Tab: ${back.join(' → ')}`);
    const scale0 = await D.page.evaluate(() => window.visualViewport ? window.visualViewport.scale : 1);
    await D.page.keyboard.down('Control'); await D.page.keyboard.press('Minus'); await D.page.keyboard.press('Minus'); await D.page.keyboard.up('Control');
    await D.page.waitForTimeout(500);
    let scale = await D.page.evaluate(() => window.visualViewport ? window.visualViewport.scale : 1);
    try {
      if (scale === scale0) {
        const cdp = await D.page.context().newCDPSession(D.page);
        await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 0.8 }).catch(() => null);
        scale = 0.8;
        x.note('Ctrl+- không đổi visualViewport trong headless — dùng CDP pageScaleFactor 0.8 / 2.');
      }
      await x.shot('zoom-80');
      const heads = await D.dlg().locator('.ant-table-thead th').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
      x.chk('Zoom 80%: lưới còn các cột', heads.length >= 3, heads.join(' | '));
      const cdp2 = await D.page.context().newCDPSession(D.page);
      await cdp2.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 }).catch(() => null);
      await D.page.waitForTimeout(400);
      await x.shot('zoom-200');
      const dlgVis = await D.dlg().isVisible().catch(() => false);
      x.chk('Zoom 200%: form Tài liệu còn mở', dlgVis && /Tài liệu/.test(await activeTab(D.page)));
      await cdp2.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 }).catch(() => null);
    } catch (e) { x.note('CDP zoom lỗi: ' + e.message); }
    await D.page.keyboard.down('Control'); await D.page.keyboard.press('0'); await D.page.keyboard.up('Control');
    x.note('Thứ tự focus «hợp lý» chưa chốt (Q-HKG-70) — chỉ ghi thứ tự, không chấm đúng/sai chuỗi.');
    q('Q-HKG-70', 'Thứ tự Tab hợp lý là gì', 'HKG_TLC_04', 'Spec không chốt thứ tự focus', 'TLC_04');
  });

  await T('TLC_05', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1'));
    await D.upload(pdf(x.name('TL1.pdf')));
    await x.shot('truoc');
    let m = await rowMenu(D, /TL1\.pdf/);
    x.obs(`menu: ${m.items}`);
    const xem = await clickVisible(m.menu.locator('.ant-dropdown-menu-item, li').filter({ hasText: /Xem/ }));
    await D.page.waitForTimeout(1500);
    const tab1 = await activeTab(D.page);
    x.chk('Xem file: vẫn tab Tài liệu', /Tài liệu/.test(tab1) && !/Sơ đồ chỗ ngồi/.test(tab1), tab1);
    await D.page.keyboard.press('Escape');
    await D.page.waitForTimeout(400);
    m = await rowMenu(D, /TL1\.pdf/);
    const hasDown = /Tải xuống/.test(m.items);
    if (hasDown) { await clickVisible(m.menu.locator('.ant-dropdown-menu-item, li').filter({ hasText: /Tải xuống/ })); await D.page.waitForTimeout(800); x.chk('Tải xuống: vẫn tab Tài liệu', /Tài liệu/.test(await activeTab(D.page))); }
    else { x.obs('menu không có «Tải xuống» — vế này không chấm'); x.note('Vế Tải xuống Blocked vì menu không có mục.'); }
    m = await rowMenu(D, /TL1\.pdf/);
    const hasDel = /Xóa/.test(m.items);
    if (hasDel) {
      await clickVisible(m.menu.locator('.ant-dropdown-menu-item, li').filter({ hasText: /^Xóa$/ }));
      await D.page.waitForTimeout(600);
      await L.dlgBtn(D.page, /^(Xóa|Đồng ý|Xác nhận)$/);
      await D.page.waitForTimeout(800);
      const left = await D.dlg().locator('.ant-table-tbody tr').filter({ hasText: /TL1\.pdf/ }).count();
      x.chk('Xóa: TL1 mất, vẫn tab Tài liệu', left === 0 && /Tài liệu/.test(await activeTab(D.page)), `còn ${left}; tab ${await activeTab(D.page)}`);
    } else x.obs('menu không có «Xóa»');
    await x.shot('sau');
    if (!xem) x.stop('TOOL', 'không bấm được «Xem» trên dòng tài liệu');
  });

  await T('TLC_07', 'P3', async (D, x) => {
    await D.addTopic(x.name('CĐ1'));
    const files = [];
    for (let k = 1; k <= 25; k++) files.push(pdf(x.name('TL' + String(k).padStart(2, '0') + '.pdf')));
    await clickVisible(D.dlg().locator('button').filter({ hasText: /Thêm tài liệu/ }));
    await D.page.waitForTimeout(800);
    await D.page.locator('input[type=file]').last().setInputFiles(files);
    await D.page.waitForTimeout(4000);
    const pop = D.page.locator('.ant-modal').filter({ hasText: 'File chờ xác nhận' }).last();
    const pend = san(await pop.innerText().catch(() => '')).replace(/\s+/g, ' ');
    x.obs(`khối chờ: ${pend.slice(0, 120)}`);
    x.chk('Hiện File chờ xác nhận (25) hoặc đủ 25 dòng chờ', /File chờ xác nhận \(25\)/.test(pend) || (pend.match(/\.pdf/g) || []).length >= 25, pend.slice(0, 80));
    await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click();
    await D.page.waitForTimeout(3000);
    const rows = await D.dlg().locator('.ant-table-tbody tr.ant-table-row').count();
    const pag = await D.dlg().locator('.ant-pagination').count();
    x.chk('Lưới có 25 dòng', rows === 25, `${rows}`);
    x.chk('Không có phân trang', pag === 0, `pagination=${pag}`);
    await x.shot('luoi-25');
    x.note('25 là mẫu, không phải ngưỡng — không chấm số tối đa.');
  });

  await T('TLC_100', 'P2', async (D, x) => {
    await D.addTopic(null); await D.addTopic(null);
    const names = [await D.nameOf(0), await D.nameOf(1)];
    x.obs(`tên mặc định: «${names[0]}» / «${names[1]}»`);
    x.chk('Hai chủ đề cùng tên mặc định', names[0] && names[0] === names[1], names.join(' | '));
    const t = await D.save();
    await x.shot('sau-luu');
    const n = (await D.topicsApi()).length;
    x.obs(`toast: ${t} · API ${n}`);
    x.chk('Không toast thành công', !OK.test(t), t);
    x.chk('Không lưu hai chủ đề trùng tên mặc định', n === 0, `API ${n}`);
  });

  await T('TLC_101', 'P3', async (D, x) => {
    await D.addTopic(null);
    const nm = await D.nameOf(0);
    x.obs(`tên trước lưu: «${nm}»`);
    const t = await D.save();
    await x.shot('sau-luu');
    const api = await D.topicsApi();
    x.obs(`toast: ${t} · API: ${(api[0] && api[0].name) || '(không lưu)'}`);
    if (OK.test(t) && api[0]) x.chk('Mở/API giữ đúng tên mặc định đã thấy', api[0].name === nm, `API «${api[0].name}»`);
    else x.chk('Không lưu thì API không có chủ đề', api.length === 0, `API ${api.length}; ${t}`);
  });

  await T('TLC_71', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    const c0 = await D.chips(i, 'truyCap');
    x.chk('Chưa có Hỗ trợ trong ô truy cập', !c0.some((c) => c.includes('Hỗ trợ')), c0.join(' / '));
    await D.tab(/Thông tin phiên họp/);
    const sel = D.dlg().locator('xpath=.//*[contains(normalize-space(.),"Người hỗ trợ")]/following::div[contains(@class,"ant-select")][1]').first();
    if (!(await sel.count())) { x.stop('FEATURE', 'không thấy ô «Người hỗ trợ» trên tab Thông tin phiên họp'); await x.shot('khong-o'); return; }
    const r = await D.pick(sel, HT);
    x.chk('Chọn được Người hỗ trợ', r.ok, (r.opts || []).slice(0, 4).join(' / '));
    await D.tab(/^\s*Tài liệu\s*$/);
    const c1 = await D.chips(0, 'truyCap');
    x.obs(`truy cập ngay sau khi chọn hỗ trợ, chưa Lưu: ${c1.join(' / ') || '(trống)'}`);
    const t = await D.saveReopen();
    const c2 = await D.chips(0, 'truyCap');
    x.chk('Sau Lưu + mở lại có thẻ Hỗ trợ', OK.test(t) && c2.some((c) => c.includes('Hỗ trợ')), `${t} · ${c2.join(' / ')}`);
    await x.shot('mo-lai');
    q('Q-HKG-102', 'Ô truy cập cập nhật ngay hay sau Lưu', 'HKG_TLC_71', 'Ghi nhận trước/sau Lưu ở actual', 'TLC_71');
  }, { seed: { attendees: ['chu_tri', 'thu_ky', 'thanh_vien'] } });

  await T('TLC_43', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1'));
    const openG = async (nm, file) => {
      await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click();
      await D.page.waitForTimeout(1000);
      const pop = D.page.locator('.ant-modal').filter({ hasText: /Tên nhóm tài liệu/ }).last();
      await pop.locator('input[placeholder="Tên nhóm tài liệu"]').fill(nm);
      await pop.locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click();
      await D.page.waitForTimeout(800);
      await D.page.locator('input[type=file]').last().setInputFiles(pdf(file));
      await D.page.waitForTimeout(2000);
      await D.page.locator('.ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click();
      await D.page.waitForTimeout(1200);
      await pop.locator('button').filter({ hasText: /^Lưu$/ }).click();
      await D.page.waitForTimeout(1200);
    };
    await openG(x.name('Nhóm1'), x.name('TL1.pdf'));
    await openG(x.name('Nhóm2'), x.name('TL2.pdf'));
    const t = await D.saveReopen();
    const body = (await D.dlg().innerText()).replace(/\s+/g, ' ');
    if (!body.includes('Nhóm1') || !OK.test(t)) { x.stop('DATA', 'nhóm không còn sau mở lại — Blocked theo HKG_TLT_53, không Failed'); await x.shot('mat-nhom'); return; }
    const btn = D.dlg().locator('button').filter({ hasText: /Thay đổi thứ tự nhóm|Sắp xếp nhóm/ });
    await x.shot('tim-control');
    if (!(await btn.count())) {
      x.stop('FEATURE', 'Không có control «Thay đổi thứ tự nhóm» — Spec mismatch TLPH_172, Blocked không Failed');
      q('TLPH_172', 'Control thay đổi thứ tự nhóm', 'HKG_TLC_43', 'Nút không có trên tab Tài liệu', 'TLC_43');
      return;
    }
    x.obs('thấy nút thứ tự nhóm');
    x.chk('Có control thứ tự nhóm', true);
  });

  await T('TLC_52', 'P1', async (D, x) => {
    const a = await openAdv(D);
    await x.shot('popup');
    if (!a.opened) { x.stop('SPEC', 'Không thấy lối mở popup tìm kiếm nâng cao ở ô Người duyệt tài liệu chung — Spec mismatch TLPH_24, Blocked không Failed'); return; }
    const txt = (await a.pop.innerText()).replace(/\s+/g, ' ');
    x.obs(`popup: ${txt.slice(0, 240)}`);
    x.chk('Popup có chế độ Tất cả / Đơn vị / Nhóm', /Tất cả/.test(txt) && /Đơn vị/.test(txt) && /Nhóm/.test(txt), txt.slice(0, 120));
    await clickVisible(a.pop.locator('label, span, button, .ant-radio-button-wrapper').filter({ hasText: /^Đơn vị$/ }));
    await D.page.waitForTimeout(800);
    const row = a.pop.locator('tr, .ant-tree-title, label').filter({ hasText: DVI }).first();
    const has = await row.count();
    x.chk('Chế độ Đơn vị có Phòng Công nghệ thông tin', has > 0);
    if (has) {
      await row.locator('input[type=checkbox]').first().check({ force: true }).catch(async () => row.click());
      await a.pop.locator('button').filter({ hasText: /^(Xác nhận|Đồng ý|Chọn)$/ }).last().click().catch(() => null);
      await D.page.waitForTimeout(800);
    }
    const chips = await D.generalChips();
    x.chk('Ô hiện thẻ đơn vị', chips.some((c) => c.includes('Công nghệ')), chips.join(' / '));
    const t = await D.saveReopen();
    x.chk('Mở lại còn thẻ', OK.test(t) && (await D.generalChips()).some((c) => c.includes('Công nghệ')), t);
    await x.shot('mo-lai');
  });

  for (const [code, pr, typed, expect] of [['TLC_53', 'P2', TV, TV], ['TLC_54', 'P3', 'viên', TV], ['TLC_55', 'P3', 'khongco', null]]) {
    await T(code, pr, async (D, x) => {
      const a = await openAdv(D);
      await x.shot('popup');
      if (!a.opened) { x.stop('SPEC', 'Không mở được popup tìm kiếm nâng cao — Spec mismatch, Blocked không Failed'); return; }
      const box = a.pop.locator('input').first();
      await box.click(); await box.fill(typed); await D.page.keyboard.press('Enter'); await D.page.waitForTimeout(1500);
      const txt = (await a.pop.innerText()).replace(/\s+/g, ' ');
      x.obs(`«${typed}»: ${txt.slice(0, 220)}`);
      if (expect) x.chk(`Kết quả có «${expect}»`, txt.includes(expect), txt.slice(0, 100));
      else x.chk('«khongco» không có dòng người', !txt.includes(TV) && !/QA-AUTOTEST Thành viên/.test(txt), txt.slice(0, 100));
      if (code === 'TLC_55') {
        await box.fill('a@b.vn'); await D.page.keyboard.press('Enter'); await D.page.waitForTimeout(1200);
        const t2 = (await a.pop.innerText()).replace(/\s+/g, ' ');
        x.obs(`«a@b.vn»: ${t2.slice(0, 180)}`);
        x.chk('email không có dòng', !/QA-AUTOTEST/.test(t2));
      }
      await D.page.keyboard.press('Escape');
    });
  }

  await T('TLC_72', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'dongBo', false);
    const r = await D.pick(D.selectOf(i, 'truyCap'), TV);
    x.chk('Chọn thanh_vien vào truy cập', r.ok, (await D.chips(i, 'truyCap')).join(' / '));
    await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click();
    await D.page.waitForTimeout(1000);
    const pop = D.page.locator('.ant-modal').filter({ hasText: /Tên nhóm|Nhóm tài liệu/ }).last();
    if (!(await pop.count())) { x.stop('FEATURE', 'không mở popup nhóm tài liệu'); await x.shot('khong-popup'); return; }
    const pt = (await pop.innerText()).replace(/\s+/g, ' ');
    x.obs(`popup nhóm: ${pt.slice(0, 240)}`);
    x.chk('Ô truy cập nhóm có sẵn Thành viên', pt.includes('Thành viên') || pt.includes(TV), pt.slice(0, 120));
    await x.shot('popup-nhom');
    await pop.locator('button').filter({ hasText: /^Hủy$/ }).click().catch(() => null);
    await D.upload(pdf(x.name('TL1.pdf')));
    const m = await rowMenu(D, /TL1\.pdf/);
    x.obs(`menu tài liệu: ${m.items}`);
    const cfg = /Truy cập|Phân quyền/.test(m.items);
    if (!cfg) x.note('Menu không có mục cấu hình truy cập tài liệu — riêng vế tài liệu không chấm Failed.');
    else x.chk('Menu có mục truy cập', true, m.items);
    await x.shot('menu-file');
    await D.page.keyboard.press('Escape');
  });

  await T('TLC_92', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'choPhepDongBo', true);
    const t = await D.saveReopen();
    x.chk('Lưu với Cho phép đồng bộ Bật', OK.test(t) && (await D.swOn(0, 'choPhepDongBo')), t);
    const btn = D.dlg().locator('button').filter({ hasText: /Đồng bộ chủ đề/ });
    await x.shot('tim-nut');
    if (!(await btn.count())) {
      x.stop('FEATURE', 'Không có nút «Đồng bộ chủ đề» — Spec mismatch TLPH_190, Blocked không Failed');
      return;
    }
    await btn.last().click();
    const toast = await toastPoll(D.page);
    x.chk('Toast đồng bộ chủ đề thành công', /Đồng bộ chủ đề thành công/.test(toast), toast);
    await x.shot('sau-dong-bo');
  }, { seed: { contents: 2 } });

  await T('TLC_93', 'P3', async (D, x) => {
    const py = spawnSync('python', ['-c', `
import json
from openpyxl import load_workbook
p = ${JSON.stringify(path.join(__dirname, 'docs', 'HKG_doc', '14. Họp không giấy', '1. Tài liệu dự án', 'Tài liệu Test', 'Module Họp không giấy', '[Test report - Meeting] Cấu hình phiên họp.xlsx'))}
wb = load_workbook(p, data_only=True, read_only=True)
names = wb.sheetnames
sh = None
for n in names:
    if 'Tài liệu phiên' in n: sh = wb[n]; break
out = {'sheets': names, 'sheet': sh.title if sh else None, 'rows': []}
if sh:
    for idx, row in enumerate(sh.iter_rows(min_row=60, max_row=70, values_only=True), start=60):
        vals = ['' if v is None else str(v).replace('\\n',' ')[:180] for v in row]
        if any(vals): out['rows'].append({'r': idx, 'c': vals[:8]})
print(json.dumps(out, ensure_ascii=False))
`], { encoding: 'utf8' });
    let info = null;
    try { info = JSON.parse((py.stdout || '').trim().split('\n').pop() || 'null'); } catch (_) {}
    const dump = path.join(OUT, 'evidence', 'HKG_TLC_93'); fs.mkdirSync(dump, { recursive: true });
    fs.writeFileSync(path.join(dump, 'R65-R66.json'), JSON.stringify(info || { err: py.stderr }, null, 2), 'utf8');
    x.obs(`sheet: ${info && info.sheet} · hàng quanh 65: ${JSON.stringify((info && info.rows) || []).slice(0, 500)}`);
    await x.shot('form');
    const rows = (info && info.rows) || [];
    const r65 = rows.find((r) => r.r === 65);
    const steps = r65 && r65.c.join(' ').trim();
    if (!info || !info.sheet || !steps) {
      x.stop('SPEC', 'Hàng R65/R66 sheet «Tài liệu phiên họp» không có bước thao tác (hoặc không đọc được) — Blocked Q-HKG-140, không Failed');
      q('Q-HKG-140', 'R65 R66 kỳ vọng trống', 'HKG_TLC_93', 'Report không có bước để làm', 'TLC_93');
      return;
    }
    x.note('Có chữ ở hàng — chép trong evidence/HKG_TLC_93/R65-R66.json. Không suy diễn thao tác khi kỳ vọng trống.');
    x.stop('SPEC', 'Đã chép hàng report; kỳ vọng trống theo Q-HKG-140 nên không chấm PASS/FAIL');
  });

  await T('TLC_99', 'P1', async (D, x) => {
    const dlg = await openCreate(ADM.page);
    await clickVisible(ADM.page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }));
    await ADM.page.waitForTimeout(1000);
    const has = await dlg.locator('button').filter({ hasText: /Thêm chủ đề/ }).count();
    await x.shotP(ADM.page, 'tao-moi');
    if (!has) {
      x.stop('FEATURE', 'Form Tạo mới không có «Thêm chủ đề» — Blocked Q-HKG-148, không Failed. Không Lưu.');
      await dlg.locator('button').filter({ hasText: /^Đóng$/ }).last().click().catch(() => null);
      await L.dlgBtn(ADM.page, /^Xác nhận$/);
      return;
    }
    x.obs('có nút Thêm chủ đề trên form Tạo mới — nhánh này mới đo');
    x.chk('Có nút Thêm chủ đề', true);
    await dlg.locator('button').filter({ hasText: /^Đóng$/ }).last().click().catch(() => null);
    await L.dlgBtn(ADM.page, /^Xác nhận$/);
  }, { noOpen: true, use: { id: 'khong-tao-99', title: 'không lưu' } });

  // ── phiên Công bố + tài liệu trong phòng (không Bắt đầu phiên) ──
  await T('TLC_17', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1'));
    const t = await D.save();
    x.chk('Dựng chủ đề', OK.test(t), t);
    await D.closeConfirm().catch(() => null);
    const o = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_17');
    if (o.ev) x.obs('ảnh phòng: ' + o.ev);
    markRoom(o, x);
    if (!o.joined) { x.stop('ENV', 'chu_tri không vào phòng Công bố (không bấm Bắt đầu phiên)'); return; }
    if (o.failed || !o.menuOk) { x.stop('FEATURE', 'chu_tri không tải được tài liệu trong phòng (415 hoặc không có Thêm tài liệu) — Blocked, không Failed'); return; }
    await D.open();
    const api = await D.topicsApi();
    x.obs(`API chủ đề: ${api.length} file=${((api[0] && api[0].files) || []).length}`);
    await D.clickDelete(0);
    const pop = await D.confirmText();
    x.obs(`popup xóa: ${pop}`);
    await x.shot('popup-xoa');
    await D.confirmYes();
    const t2 = await D.saveReopen();
    const left = await D.count();
    x.obs(`sau xóa: toast ${t2} · còn ${left} chủ đề`);
    x.note('Ghi nhận cho xóa hay chặn — Q-HKG-138. Không chấm đúng/sai vì spec ghi nhận.');
    if (left === 0) x.chk('Đã xóa được chủ đề trên phiên Công bố', OK.test(t2));
    else x.obs('chủ đề còn — hệ chặn hoặc không lưu lệnh xóa');
  }, { room: true });

  await T('TLC_66', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'dongBo', false);
    await D.pick(D.selectOf(i, 'truyCap'), TV);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', 'không lưu truy cập thanh_vien: ' + t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_66');
    markRoom(o, x);
    if (o.failed || !o.joined) { x.stop('FEATURE', 'không có tài liệu Đã duyệt do chu_tri tải trong phòng'); return; }
    const tv = await lobbyMenu('thanh_vien', x.m, /^Tài liệu phiên họp$/, 'HKG_TLC_66', 'tv');
    const ht = await lobbyMenu('ho_tro', x.m, /^Tài liệu phiên họp$/, 'HKG_TLC_66', 'ht');
    const f = x.name('TL1.pdf');
    x.obs(`thanh_vien thấy file=${(tv.body || '').includes('TL1')} · ho_tro thấy=${(ht.body || '').includes('TL1')}`);
    x.chk('thanh_vien thấy TL1', (tv.body || '').includes(f) || (tv.body || '').includes('TL1.pdf'));
    x.chk('ho_tro không thấy TL1', !((ht.body || '').includes(f) || (ht.body || '').includes('TL1.pdf')));
  }, { room: true });

  await T('TLC_67', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'dongBo', false);
    for (let n = 0; n < 6; n++) {
      const xbtn = D.selectOf(i, 'truyCap').locator('.anticon-close');
      if (!(await xbtn.count())) break;
      await xbtn.first().click(); await D.page.waitForTimeout(250);
    }
    x.obs(`ô truy cập sau tắt đồng bộ: ${(await D.chips(i, 'truyCap')).join(' / ') || '(trống)'}`);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', 'không lưu: ' + t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_67');
    markRoom(o, x);
    if (o.failed || !o.joined) { x.stop('FEATURE', 'không có tài liệu Đã duyệt trong phòng'); return; }
    for (const [alias, shotN] of [['thanh_vien', 'tv'], ['ho_tro', 'ht'], ['thu_ky', 'tk']]) {
      const v = await lobbyMenu(alias, x.m, /^Tài liệu phiên họp$/, 'HKG_TLC_67', shotN);
      const see = (v.body || '').includes('TL1.pdf');
      x.chk(`${alias} thấy TL1`, see, (v.body || '').slice(0, 80));
    }
  }, { room: true });

  await T('TLC_84', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'tuDongDuyet', false);
    await D.pick(D.selectOf(i, 'duyetCD'), TK);
    await D.pick(D.generalSel(), ND);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', 'không lưu cấu hình duyệt: ' + t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_84');
    markRoom(o, x);
    if (o.failed || !o.joined) { x.stop('FEATURE', 'chu_tri không tải được trong phòng'); return; }
    x.chk('Trong phòng TL1 ở Đã duyệt', /Đã duyệt/.test(o.cnt || '') && (o.names || []).some((n) => /TL1/.test(n)), `${o.cnt} · ${(o.names || []).join('|')}`);
    await x.shot('da-duyet');
  }, { room: true });

  const syncCase = async (code, pr, fn) => T(code, pr, fn, { room: true, seed: { contents: 2 } });
  await syncCase('TLC_89', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'dongBo', false);
    await D.pick(D.selectOf(i, 'truyCap'), TV);
    await D.setSw(i, 'choPhepDongBo', true);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', 'không lưu: ' + t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_89');
    markRoom(o, x);
    if (o.failed || !o.joined) { x.stop('FEATURE', 'không có TL1 Đã duyệt để đồng bộ'); return; }
    const nd = await contentDocs('thanh_vien', x.m, /ND1/, 'HKG_TLC_89', 'nd1');
    x.obs(`ND1 body có TL1=${(nd.body || '').includes('TL1')} · khối=${/Tài liệu thuộc nội dung/.test(nd.body || '')}`);
    const nd2 = await contentDocs('thanh_vien', x.m, /ND2/, 'HKG_TLC_89', 'nd2');
    x.obs(`ND2 có TL1=${(nd2.body || '').includes('TL1')}`);
    const ht = await contentDocs('ho_tro', x.m, /ND1/, 'HKG_TLC_89', 'ht-nd1');
    x.obs(`ho_tro ND1 có TL1=${(ht.body || '').includes('TL1')}`);
    if (!/Tài liệu thuộc nội dung/.test(nd.body || '')) { x.stop('FEATURE', 'không thấy khối «Tài liệu thuộc nội dung» — Q-HKG-102, không Failed'); return; }
    x.chk('thanh_vien thấy TL1 ở nội dung ND1', (nd.body || '').includes('TL1.pdf') || (nd.body || '').includes('TL1'));
    q('Q-HKG-102', 'Đồng bộ xuống nội dung nào', 'HKG_TLC_89', 'Ghi nhận ND1/ND2/ho_tro ở actual', 'TLC_89 TLC_90 TLC_91');
  });
  await syncCase('TLC_90', 'P2', async (D, x) => {
    if (byId.HKG_TLC_89 !== 'PASS') { x.stop('DATA', 'HKG_TLC_89 cùng lượt không PASS — case này Blocked, không Failed'); return; }
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'choPhepDongBo', true);
    await D.save(); await D.closeConfirm().catch(() => null);
    const o = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_90');
    markRoom(o, x);
    if (o.failed) { x.stop('FEATURE', 'không tải được TL1'); return; }
    const before = await contentDocs('thanh_vien', x.m, /ND1/, 'HKG_TLC_90', 'truoc');
    if (!(before.body || '').includes('TL1')) { x.stop('DATA', 'đối chứng: thanh_vien chưa thấy TL1 ở ND1 trước khi Tắt'); return; }
    await D.open(); await D.setSw(0, 'choPhepDongBo', false);
    const t = await D.save();
    x.chk('Tắt đồng bộ lưu được', OK.test(t), t);
    const after = await contentDocs('thanh_vien', x.m, /ND1/, 'HKG_TLC_90', 'sau');
    x.chk('ND1 không còn TL1', !(after.body || '').includes('TL1.pdf'));
  });
  await syncCase('TLC_91', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    await D.setSw(i, 'choPhepDongBo', true);
    await D.save(); await D.closeConfirm().catch(() => null);
    const a = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_91');
    markRoom(a, x);
    if (a.failed) { x.stop('FEATURE', 'không tải TL1'); return; }
    const b = await roomAdd(x.m, x.name('CĐ1'), pdf(x.name('TL2.pdf')), 'HKG_TLC_91');
    x.keep(b && b.ev);
    x.obs(`TL2: joined=${b.joined} failed=${b.failed} names=${(b.names || []).join('|')}`);
    const nd = await contentDocs('thanh_vien', x.m, /ND1/, 'HKG_TLC_91', 'nd1');
    x.chk('ND1 có TL1', (nd.body || '').includes('TL1'));
    x.chk('ND1 có TL2', (nd.body || '').includes('TL2'));
  });

  // ── thanh_vien thêm ở màn chờ ──
  async function prepTopic(D, x, { auto = true, general = null, topicApprover = null, preparer = TV } = {}) {
    if (general) await D.pick(D.generalSel(), general);
    const i = await D.addTopic(x.name('CĐ1'));
    if (!auto) await D.setSw(i, 'tuDongDuyet', false);
    if (topicApprover) await D.pick(D.selectOf(i, 'duyetCD'), topicApprover);
    if (preparer) await D.pick(D.selectOf(i, 'chuanBi'), preparer);
    const t = await D.save();
    return t;
  }
  async function afterMember(id, x, o) {
    if (!o || o.login === false) { x.stop('ACCOUNT', 'không đăng nhập được alias: ' + (o && o.err)); return null; }
    x.obs(`hàng=${o.rowFound} menu=${o.menu || ''} thêm=${o.addOk} toast=${o.toast || ''} đếm=${counters(o.tvText || '')}`);
    x.keep(o.ev1); x.keep(o.ev2); x.keep(o.ev3);
    if (!o.rowFound || !o.addOk) { x.stop('FEATURE', 'thanh_vien không thêm được tài liệu ở màn chờ'); return null; }
    return o;
  }

  await T('TLC_61', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1'));
    x.obs(`ô chuẩn bị để trống: ${(await D.chips(i, 'chuanBi')).join(' / ') || '(trống)'}`);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL-tv.pdf')), 'HKG_TLC_61');
    if (!o || o.login === false) { x.stop('ACCOUNT', 'không login thanh_vien'); return; }
    x.obs(`thanh_vien hàng=${o.rowFound} thêm=${o.addOk} menu=${o.menu || ''}`);
    x.chk('thanh_vien không thêm được (không phải người chuẩn bị)', !o.addOk || !o.rowFound, o.menu || o.txt || '');
    await D.open();
    await D.upload(pdf(x.name('TL1.pdf')));
    const t2 = await D.save();
    const api = await D.topicsApi();
    const files = (api[0] && api[0].files) || [];
    x.chk('admin_A thêm được TL1', OK.test(t2) && files.some((f) => /TL1/.test(f.displayName || f.name || '')), `${t2} · ${files.length} file`);
    await x.shot('admin-them');
  });

  await T('TLC_65', 'P2', async (D, x) => {
    const a = await D.addTopic(x.name('CĐ1'));
    await D.pick(D.selectOf(a, 'chuanBi'), TV);
    const b = await D.addTopic(x.name('CĐ2'));
    await D.pick(D.selectOf(b, 'chuanBi'), 'Phòng Công nghệ');
    const t = await D.save();
    x.obs(`lưu gán chuẩn bị: ${t}`);
    await D.closeConfirm().catch(() => null);
    const bell = await bellOf('thanh_vien', 'HKG_TLC_65', 'chuong-tv');
    x.obs(`chuông thanh_vien found=${bell && bell.found} «${(bell && bell.text) || ''}»`);
    let ql = null;
    try { ql = await bellOf('quan_ly', 'HKG_TLC_65', 'chuong-ql'); } catch (e) { x.obs('quan_ly: ' + e.message.slice(0, 80)); }
    x.obs(`chuông quan_ly: ${ql ? (ql.found + ' ' + (ql.text || '')) : 'không login'}`);
    x.note('Kênh và chữ thông báo chỉ ghi nhận (Q-HKG-134), không chấm đúng/sai câu chữ.');
    q('Q-HKG-134', 'Thông báo gán người chuẩn bị', 'HKG_TLC_65', 'Chữ và kênh chưa chốt', 'TLC_65 TLC_88');
  });

  await T('TLC_79', 'P1', async (D, x) => {
    const t = await prepTopic(D, x, { auto: true, general: ND, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_79');
    if (!(await afterMember('HKG_TLC_79', x, o))) return;
    x.obs(`trạng thái dòng/bộ đếm: ${counters(o.tvText || '')}`);
    const cs = await openPanel('chu_tri', x.m.id);
    try {
      const panel = san(await L.bodyText(cs.page));
      await x.shotP(cs.page, 'panel');
      x.obs(`panel chu_tri: ${counters(panel)}`);
      x.note('Đã duyệt hay Chờ duyệt khi có người duyệt chung — ghi nhận Q-HKG-136, không tự chấm một phía.');
    } finally { await cs.ctx.close(); }
    q('Q-HKG-136', 'Tự động duyệt Bật + người duyệt chung', 'HKG_TLC_79', 'Hai cách hiểu Đã duyệt / Chờ duyệt', 'TLC_79');
  });

  await T('TLC_81', 'P1', async (D, x) => {
    const t = await prepTopic(D, x, { auto: false, topicApprover: TK, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_81');
    if (!(await afterMember('HKG_TLC_81', x, o))) return;
    const cnt = counters(o.tvText || '');
    x.obs(`bộ đếm thanh_vien: ${cnt}`);
    if (!/Chờ duyệt/.test(cnt) && !/Chờ duyệt/.test(o.tvText || '')) { x.stop('DATA', 'tài liệu thanh_vien không ở Chờ duyệt — không duyệt tiếp để tránh chấm sai'); return; }
    const s = await openPanel('thu_ky', x.m.id);
    try {
      const row = s.page.locator('.ant-modal .ant-table-tbody tr').filter({ hasText: 'TL1.pdf' }).first();
      if (!(await row.count())) { x.stop('FEATURE', 'panel thu_ky không có dòng TL1'); await x.shotP(s.page, 'panel-trong'); return; }
      await row.locator('input[type=checkbox]').first().check({ force: true });
      const clicked = await clickVisible(s.page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/ }));
      await L.dlgBtn(s.page, /^(Đồng ý|Xác nhận|OK)$/);
      await s.page.waitForTimeout(2000);
      const after = counters(await L.bodyText(s.page));
      await x.shotP(s.page, 'sau-duyet');
      x.chk('thu_ky duyệt → Đã duyệt', clicked && /Đã duyệt:\s*1/.test(after), after);
    } finally { await s.ctx.close(); }
  });

  await T('TLC_83', 'P1', async (D, x) => {
    const t = await prepTopic(D, x, { auto: false, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_83');
    if (!(await afterMember('HKG_TLC_83', x, o))) return;
    x.obs(`trạng thái khi tắt tự duyệt và không người duyệt: ${counters(o.tvText || '')} · đoạn ${(o.tvText || '').slice(0, 180)}`);
    x.note('Chỉ ghi nhận trạng thái (Q-HKG-136), không chấm PASS/FAIL một nhãn.');
  });

  await T('TLC_85', 'P1', async (D, x) => {
    const t = await prepTopic(D, x, { auto: false, topicApprover: TK, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_85');
    if (!(await afterMember('HKG_TLC_85', x, o))) return;
    if (!/Chờ duyệt/.test(o.tvText || '')) { x.stop('DATA', 'chưa ở Chờ duyệt: ' + counters(o.tvText || '')); return; }
    const s = await openPanel('thu_ky', x.m.id);
    try {
      const row = s.page.locator('.ant-modal .ant-table-tbody tr').filter({ hasText: 'TL1.pdf' }).first();
      if (!(await row.count())) { x.stop('FEATURE', 'không có dòng để từ chối'); await x.shotP(s.page, 'panel'); return; }
      await row.locator('input[type=checkbox]').first().check({ force: true });
      await clickVisible(s.page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/ }));
      await s.page.waitForTimeout(800);
      const reason = `QA-AUTOTEST TLC_85 ${L.RUN_ID} ly do`;
      await s.page.locator('[role=dialog] textarea').last().fill(reason).catch(() => null);
      await x.shotP(s.page, 'ly-do');
      await L.dlgBtn(s.page, /^Từ chối$/);
      await s.page.waitForTimeout(2000);
      const after = san(await L.bodyText(s.page));
      x.obs(`sau từ chối: ${counters(after)}`);
      x.chk('Có dấu hiệu từ chối', /Từ chối:\s*[1-9]/.test(after) || /từ chối/i.test(after), counters(after));
    } finally { await s.ctx.close(); }
  });

  await T('TLC_86', 'P2', async (D, x) => {
    if (byId.HKG_TLC_85 !== 'PASS') { x.stop('DATA', 'HKG_TLC_85 cùng lượt không PASS — Blocked, không Failed'); return; }
    x.note('TLC_85 PASS cùng lượt. Luồng sửa/tải lại sau từ chối ghi nhận ở case này.');
    const t = await prepTopic(D, x, { auto: false, topicApprover: TK, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_86');
    if (!(await afterMember('HKG_TLC_86', x, o))) return;
    x.obs(`menu sau thêm: ${o.menu}`);
    x.note('Có mục sửa/tải lại hay không — Q-HKG-143, ghi menu, không chấm khi spec chưa chốt thao tác.');
    q('Q-HKG-143', 'Sửa tài liệu bị từ chối', 'HKG_TLC_86', 'Menu quan sát ghi ở actual', 'TLC_86');
  });

  await T('TLC_87', 'P1', async (D, x) => {
    const t = await prepTopic(D, x, { auto: true, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_87');
    if (!(await afterMember('HKG_TLC_87', x, o))) return;
    if (!/Đã duyệt/.test(o.tvText || '')) {
      x.stop('DATA', 'Tài liệu không ở Đã duyệt (HKG_TLC_78 cùng điều kiện đã FAIL lượt trước; lượt này cũng không Đã duyệt) — Blocked, không Failed');
      return;
    }
    x.obs(`menu: ${o.menu}`);
    x.chk('Menu không có Xóa đang bật', !/Xóa/.test(o.menu || ''));
    await x.shot('menu');
  });

  await T('TLC_88', 'P2', async (D, x) => {
    const t = await prepTopic(D, x, { auto: false, topicApprover: ND, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_88');
    if (!(await afterMember('HKG_TLC_88', x, o))) return;
    const bell = await bellOf('nguoi_duyet_tl', 'HKG_TLC_88', 'chuong');
    if (!bell || bell.login === false) { x.stop('ACCOUNT', 'không vào được nguoi_duyet_tl để đọc chuông'); return; }
    x.obs(`chuông nguoi_duyet_tl found=${bell.found} «${bell.text || ''}»`);
    x.note('Chỉ ghi nhận có/không câu «Bạn có tài liệu mới cần duyệt!» (Q-HKG-134).');
  });

  await T('TLC_94', 'P1', async (D, x) => {
    const sw = await setPrep(D, false);
    x.obs(`công tắc chuẩn bị sau công bố: ${JSON.stringify(sw)}`);
    if (!sw.found) { x.stop('FEATURE', 'không thấy công tắc «Chuẩn bị tài liệu sau khi công bố»'); await x.shot('khong-cong-tac'); return; }
    const i = await D.addTopic(x.name('CĐ1'));
    await D.pick(D.selectOf(i, 'chuanBi'), TV);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    const g = await guiDuyet(D);
    x.obs(`Gửi Duyệt: ${g} · status ${await statusOf(x.m.id)}`);
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_94');
    if (!o || o.login === false) { x.stop('ACCOUNT', 'thanh_vien'); return; }
    x.obs(`thêm khi Chờ duyệt, công tắc Tắt: hàng=${o.rowFound} thêm=${o.addOk} toast=${o.toast || ''}`);
    if (!o.rowFound) { x.stop('DATA', 'thanh_vien không thấy phiên/chủ đề ở màn chờ'); return; }
    x.chk('Thêm được tài liệu khi công tắc Tắt', !!o.addOk, o.menu || '');
  }, { draft: true });

  await T('TLC_95', 'P1', async (D, x) => {
    x.note('HKG_TLC_78 không chạy trong lượt này — làm bước thêm tài liệu, không dùng lại kết quả lượt cũ.');
    const sw = await setPrep(D, false);
    x.obs(`công tắc: ${JSON.stringify(sw)}`);
    const i = await D.addTopic(x.name('CĐ1'));
    await D.pick(D.selectOf(i, 'chuanBi'), TV);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_95');
    if (!(await afterMember('HKG_TLC_95', x, o))) return;
    x.chk('Sau Công bố, công tắc Tắt, thanh_vien thêm được', !!o.addOk);
  });

  await T('TLC_96', 'P1', async (D, x) => {
    if (byId.HKG_TLC_94 !== 'PASS') { x.stop('DATA', 'HKG_TLC_94 cùng lượt không PASS — Blocked, không Failed'); return; }
    const sw = await setPrep(D, true);
    x.obs(`công tắc Bật: ${JSON.stringify(sw)}`);
    if (!sw.found || sw.on !== true) { x.stop('FEATURE', 'không gạt được công tắc sang Bật'); return; }
    const i = await D.addTopic(x.name('CĐ1'));
    await D.pick(D.selectOf(i, 'chuanBi'), TV);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    const g = await guiDuyet(D);
    x.obs(`Gửi Duyệt: ${g}`);
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_96');
    if (!o || o.login === false) { x.stop('ACCOUNT', 'thanh_vien'); return; }
    x.obs(`cách chặn: hàng=${o.rowFound} menu=${o.menu || ''} thêm=${o.addOk} toast=${o.toast || ''} writes=${(o.writes || []).join('; ')}`);
    x.chk('Không thêm được khi công tắc Bật trước Công bố', !o.addOk, o.menu || o.txt || '');
    q('Q-HKG-141', 'Cách chặn chuẩn bị trước công bố', 'HKG_TLC_96', 'Ghi nhận ẩn nút / lỗi / API ở actual', 'TLC_96');
  }, { draft: true });

  await T('TLC_97', 'P1', async (D, x) => {
    const sw = await setPrep(D, true);
    x.obs(`công tắc: ${JSON.stringify(sw)}`);
    const i = await D.addTopic(x.name('CĐ1'));
    await D.pick(D.selectOf(i, 'chuanBi'), TV);
    const t = await D.save();
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_97');
    if (!(await afterMember('HKG_TLC_97', x, o))) return;
    x.chk('Thêm được sau Công bố', !!o.addOk);
    x.chk('Bộ đếm Đã duyệt 1', /Đã duyệt:\s*1/.test(o.tvText || ''), counters(o.tvText || ''));
  });

  await T('TLC_102', 'P1', async (D, x) => {
    const t = await prepTopic(D, x, { auto: false, general: TK, topicApprover: ND, preparer: TV });
    if (!OK.test(t)) { x.stop('DATA', t); return; }
    await D.closeConfirm().catch(() => null);
    const o = await memberUpload(x.m, x.name('CĐ1'), pdf(x.name('TL1.pdf')), 'HKG_TLC_102');
    if (!(await afterMember('HKG_TLC_102', x, o))) return;
    if (!/Chờ duyệt/.test(o.tvText || '')) { x.stop('DATA', 'không ở Chờ duyệt: ' + counters(o.tvText || '')); return; }
    const s = await openPanel('thu_ky', x.m.id);
    try {
      const row = s.page.locator('.ant-modal .ant-table-tbody tr').filter({ hasText: 'TL1.pdf' }).first();
      const has = await row.count();
      let clicked = false;
      if (has) {
        await row.locator('input[type=checkbox]').first().check({ force: true }).catch(() => null);
        clicked = await clickVisible(s.page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/ }));
        await L.dlgBtn(s.page, /^(Đồng ý|Xác nhận|OK)$/);
        await s.page.waitForTimeout(2000);
      }
      const after = san(await L.bodyText(s.page));
      await x.shotP(s.page, 'thu-ky-duyet-truoc');
      x.obs(`thu_ky (người duyệt chung) bấm trước: có dòng=${has} bấm=${clicked} · ${counters(after)}`);
      if (/Đã duyệt:\s*1/.test(after)) x.chk('Chưa Đã duyệt khi duyệt chung bấm trước', false, counters(after));
      else x.obs('chưa thấy Đã duyệt 1 — ghi nhận cách hệ xử lý, vế chấm cùng build QTP_32 không lấy từ lượt khác');
      x.note('HKG_QTP_32 không chạy cùng lượt/cùng build này → không PASS vế «chưa Đã duyệt» theo PRE_L01_DUNG. nguoi_duyet_tl không vào panel trong lượt này (Q-HKG-49).');
      if (!/Đã duyệt:\s*1/.test(after)) x.stop('SPEC', 'đã ghi nhận thao tác duyệt trước; không chấm PASS vì thiếu QTP_32 cùng build');
    } finally { await s.ctx.close(); }
  });
}

function writeReport() {
  for (const id of SKIP) if (!results.some((r) => r.id === id)) results.push({ id, status: 'NOT-RUN', summary: 'Lane security / XSS — không chạy (không được gọi tên trong lượt này).' });
  const c = {};
  results.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; });
  const lines = [];
  lines.push('# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu');
  lines.push('');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- URL đã bắn vào: ${FP.url || L.BASE}`);
  lines.push(`- Commit / phiên bản: ${FP.commit || '?'} · bundle: ${(FP.bundle || '').split('/').pop() || '?'}`);
  lines.push(`- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)`);
  lines.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  lines.push(`- Run ID: ${L.RUN_ID} | Môi trường: stag`);
  const cnt = (s) => c[s] || 0;
  lines.push(`- Tiến độ: ${results.length} · PASS ${cnt('PASS')} · FAIL ${cnt('FAIL')} · BLOCKED ${cnt('BLOCKED')} · OBSERVED ${cnt('OBSERVED')} · NOT-RUN ${cnt('NOT-RUN')} · INVALIDATED ${cnt('INVALIDATED')}`);
  lines.push(`- Cổng dụng cụ đo: ${FP.selftest} · Vệ sinh dữ liệu: ${FP.hygiene || '—'}`);
  lines.push('- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy');
  lines.push('');
  lines.push('## Giới hạn của phép đo này');
  lines.push(`- GET /api/account/my-profile: HTTP ${FP.profile == null ? '?' : FP.profile} (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).`);
  if (FP.sweepNote) lines.push('- ' + FP.sweepNote);
  lines.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò.');
  lines.push('- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).');
  lines.push('- Case đã có kết quả đo trước đó không chạy lại.');
  lines.push('- Không tạo bug ticket.');
  lines.push('');
  const sec = (pred, title) => { lines.push('## ' + title); const rows = results.filter(pred); lines.push(rows.map((r) => `- **${r.id}**: ${r.summary || ''}${r.evidence && r.evidence.length ? ` · bằng chứng: ${r.evidence.join(', ')}` : ''}`).join('\n') || '- (không có)'); lines.push(''); };
  sec((r) => r.status === 'FAIL', 'FAIL');
  sec((r) => r.status === 'BLOCKED', 'BLOCKED');
  sec((r) => r.status === 'NOT-RUN', 'NOT-RUN');
  sec((r) => r.status === 'OBSERVED', 'OBSERVED');
  lines.push('## PASS');
  lines.push(results.filter((r) => r.status === 'PASS').map((r) => r.id.replace('HKG_', '')).join(' · ') || '(không có)');
  lines.push('');
  const bad = CLEAN.filter((x) => x.verdict !== 'sạch');
  lines.push('## Dọn dẹp');
  lines.push(`- Đã dọn theo id của RUN_ID ${L.RUN_ID}: ${CLEAN.length} phiên · sạch ${CLEAN.filter((x) => x.verdict === 'sạch').length} · CLEANUP_FAILED ${bad.length}`);
  lines.push(`- Sweeper đọc lại còn: ${FP.leftAfterSweep == null ? '?' : FP.leftAfterSweep}`);
  lines.push('');
  lines.push('## Sổ câu hỏi');
  lines.push(QUESTIONS.map((q) => `### ${q.n} — ${q.title}\n- Phát sinh ở: ${q.checkId}\n- Vấn đề: ${q.vanDe}\n- Ảnh hưởng: ${q.anhHuong}`).join('\n\n') || '- (không phát sinh câu mới)');
  lines.push('');
  lines.push('## Bài học UI / TC đề xuất');
  lines.push('| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |');
  lines.push('|---|---|---|---|');
  lines.push('| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |');
  if (FP.hygiene && /INVALIDATED/.test(FP.hygiene)) lines.unshift('> **INVALIDATED** — không trích số lượt này sang báo cáo khác.\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  save();
}

async function sweep() {
  const r = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${L.RUN_ID}')&$select=Id,Title&$top=100`);
  const raw = r.json && r.json.value;
  if (!Array.isArray(raw)) {
    FP.sweepNote = 'odata contains không trả danh sách (HTTP ' + r.status + ') — chỉ dọn id đã tạo của RUN_ID này';
    for (const m of created) {
      if (!m || !String(m.title || '').includes('QA-AUTOTEST') || !String(m.title || '').includes(L.RUN_ID)) continue;
      if (CLEAN.some((c) => c.id === m.id && c.verdict === 'sạch')) continue;
      await cleanupOne(m);
    }
    let left = 0;
    for (const m of created) {
      if (!m || !String(m.title || '').includes(L.RUN_ID)) continue;
      const g = await ADM.api('GET', '/api/meeting-config/' + m.id);
      if (g.status >= 200 && g.status < 300 && g.json) left += 1;
    }
    FP.leftAfterSweep = left;
    if (left) console.log('CÒN SÓT', left, 'phiên của RUN_ID (đọc từng id)');
    else console.log('Đọc lại RUN_ID: 0 phiên QA-AUTOTEST');
    return;
  }
  const rows = raw.filter((v) => String(v.Title || v.title || '').includes('QA-AUTOTEST') && String(v.Title || v.title || '').includes(L.RUN_ID));
  for (const v of rows) {
    const id = v.Id || v.id; const title = v.Title || v.title;
    if (CLEAN.some((c) => c.id === id && c.verdict === 'sạch')) continue;
    await cleanupOne({ id, title });
  }
  const again = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${L.RUN_ID}')&$select=Id,Title&$top=100`);
  const left = ((again.json && again.json.value) || []).filter((v) => String(v.Title || '').includes('QA-AUTOTEST') && String(v.Title || '').includes(L.RUN_ID));
  FP.leftAfterSweep = left.length;
  if (left.length) console.log('CÒN SÓT', left.map((v) => v.Title).join(' | '));
  else console.log('Đọc lại RUN_ID: 0 phiên QA-AUTOTEST');
}

async function main() {
  const gate = spawnSync(process.execPath, ['--use-system-ca', '-e', `fetch(${JSON.stringify(L.BASE)}).then(r=>process.exit(r.status<400?0:1)).catch(()=>process.exit(1))`], { encoding: 'utf8' });
  if (gate.status !== 0) {
    fs.writeFileSync(path.join(__dirname, 'results', `ENV-GATE-FAILED-tlc-rest-${STAMP}.md`), `# Cổng môi trường không đạt\n\n- URL: ${L.BASE}\n- HTTP không 2xx/3xx hoặc không nối được.\n`, 'utf8');
    console.error('Cổng môi trường: KHÔNG ĐẠT (HTTP). Dừng.');
    process.exit(2);
  }
  BROWSER = await L.chromium.launch({ headless: true });
  ADM = await L.login(BROWSER, 'admin_A');
  FP.url = ADM.page.url().startsWith(L.BASE) ? L.BASE : ADM.page.url();
  const khop = xacNhanDungHe(FP.url, L.BASE);
  if (!khop.khop) throw new Error('E-02 lệch hệ');
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  const me = await ADM.api('GET', '/api/account/my-profile');
  FP.profile = me.status;
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    const ur = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    IDS[a] = (ur.json || {}).id;
    if (!(ur.status >= 200 && ur.status < 300) || !IDS[a]) FP.identityFail = (FP.identityFail ? FP.identityFail + ', ' : '') + a + ':' + ur.status;
  }
  if (!IDS.chu_tri || !IDS.thanh_vien) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# Cổng môi trường không đạt\n\n- URL: ${FP.url}\n- GET /api/account/my-profile: HTTP ${me.status} (endpoint này trả lỗi nội bộ; cổng dùng API identity như run-wave4-s1).\n- API identity by-username: ${FP.identityFail || 'thiếu id'}\n`, 'utf8');
    console.error('Cổng môi trường: KHÔNG ĐẠT (identity). Dừng.');
    await BROWSER.close();
    process.exit(2);
  }
  TPL = await L.findTemplate(ADM);
  console.log('Canary: dựng phiên và mở form Tài liệu…');
  const canary = await seedPub('CANARY');
  const D = Form(ADM.page, canary); D.adm = ADM; D.out = OUT;
  // UI 25/11+: form full-page /config; nút thêm nhóm là icon «+» cạnh «Tự động duyệt» (không còn chữ «Thêm chủ đề»).
  let add = 0;
  for (let k = 0; k < 2 && !add; k++) {
    await D.open();
    for (let i = 0; i < 6 && !add; i++) {
      const scope = ADM.page.locator('.ant-tabs-tabpane-active, .meeting-page-shell-container, main, body').last();
      const byText = await scope.locator('button').filter({ hasText: /Thêm chủ đề|Thêm nhóm tài liệu|Thêm nhóm/ }).count();
      const byPlus = await ADM.page.locator('button').filter({ has: ADM.page.locator('.anticon-plus, [aria-label="plus"]') }).count();
      add = byText || byPlus;
      if (!add) await ADM.page.waitForTimeout(2000);
    }
  }
  if (!add) {
    const evDir = path.join(OUT, 'evidence', 'CANARY'); fs.mkdirSync(evDir, { recursive: true });
    await ADM.page.screenshot({ path: path.join(evDir, 'canary-form.png'), fullPage: true }).catch(() => null);
    const info = await ADM.page.evaluate(() => ({
      path: location.pathname + location.search,
      dialogs: [...document.querySelectorAll('[role=dialog]')].map((d) => d.innerText.replace(/\s+/g, ' ').slice(0, 160)),
      buttons: [...document.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40).slice(0, 30),
    })).catch((e) => ({ err: String(e.message).slice(0, 120) }));
    const safe = JSON.stringify(info).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# Canary không đạt\n\nMở form Cập nhật phiên không thấy nút thêm nhóm/chủ đề (chữ hoặc icon +) sau 2 lần mở.\n\n- URL: ${FP.url}\n- Phiên canary: ${canary.id}\n- Quan sát (đã che email): ${safe}\n- Ảnh: evidence/CANARY/canary-form.png\n`, 'utf8');
    console.error('Canary: KHÔNG ĐẠT', safe.slice(0, 400));
    await cleanupOne(canary);
    await BROWSER.close();
    process.exit(2);
  }
  await cleanupOne(canary);
  console.log('Cổng môi trường: ĐẠT. Canary form Tài liệu có nút thêm nhóm (+/Thêm chủ đề). URL', FP.url);
  await cases();
  const vs = kiemVeSinh(results.map((r) => ({ id: r.id, text: (r.actual || r.summary || 'đo ' + r.id + ' ' + (r.time || '')).slice(0, 800) })));
  FP.hygiene = vs.sach ? 'SẠCH' : 'INVALIDATED — ' + vs.tomTat();
  if (!vs.sach) {
    console.error('VỆ SINH INVALIDATED', vs.tomTat());
    results.forEach((r) => { if (r.status === 'PASS' || r.status === 'FAIL') r.status = 'INVALIDATED'; });
  }
  await sweep();
  writeReport();
  await BROWSER.close();
  const c = {}; results.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; });
  console.log('TỔNG', JSON.stringify(c), OUT);
  process.exit(c.FAIL ? 1 : 0);
}
main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { if (ADM) for (const m of created) await cleanupOne(m); if (ADM) await sweep(); } catch (_) {}
  try { writeReport(); } catch (_) {}
  try { if (BROWSER) await BROWSER.close(); } catch (_) {}
  process.exit(1);
});
